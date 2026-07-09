#!/usr/bin/env python3
"""Claude/Fable AI behavior training loop for Robot Bi.

This loop is intentionally read-only with respect to project source. It calls
Claude Code in plan mode, asks it to improve Robot Bi's prompt/persona/eval
artifacts, and writes reports under .claude-ai-train/.
"""

from __future__ import annotations

import argparse
import fcntl
import json
import os
import re
import subprocess
import sys
import threading
import time
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


DEFAULT_MODEL = os.environ.get("CLAUDE_AI_TRAIN_MODEL", "claude-fable-5")
DEFAULT_EFFORT = os.environ.get("CLAUDE_AI_TRAIN_EFFORT", "high")
DEFAULT_FALLBACK_MODEL = os.environ.get("CLAUDE_AI_TRAIN_FALLBACK_MODEL", "claude-opus-4-8")
DEFAULT_FALLBACK_EFFORT = os.environ.get("CLAUDE_AI_TRAIN_FALLBACK_EFFORT", "high")
DEFAULT_CLAUDE = os.environ.get(
    "CLAUDE_AI_TRAIN_CLAUDE", "/home/huyphung/bin/claude-review-loop-account"
)
DEFAULT_MAX_TURNS = int(os.environ.get("CLAUDE_AI_TRAIN_MAX_TURNS", "80"))
DEFAULT_INTERVAL_SECONDS = int(os.environ.get("CLAUDE_AI_TRAIN_INTERVAL_SECONDS", "1800"))
DEFAULT_TIMEOUT_SECONDS = int(os.environ.get("CLAUDE_AI_TRAIN_TIMEOUT_SECONDS", "7200"))
DEFAULT_LIMIT_RETRY_SECONDS = int(os.environ.get("CLAUDE_AI_TRAIN_LIMIT_RETRY_SECONDS", "120"))
DEFAULT_FALLBACK_ON_LIMIT = os.environ.get("CLAUDE_AI_TRAIN_FALLBACK_ON_LIMIT", "true").lower() not in {
    "0",
    "false",
    "no",
}
DEFAULT_NOTIFY_ENABLED = os.environ.get("CLAUDE_AI_TRAIN_NOTIFY", "true").lower() not in {
    "0",
    "false",
    "no",
}
DEFAULT_NOTIFY_APP = os.environ.get("CLAUDE_AI_TRAIN_NOTIFY_APP", "Claude-AI-Train-Loop")

STATE_FILES = {
    "STATUS_UPDATE": "STATUS.md",
    "LATEST": "LATEST.md",
    "TRAINING_REPORT": "TRAINING_REPORT.md",
    "PROMPT_PACK": "PROMPT_PACK.md",
    "AI_EVAL_RUBRIC": "AI_EVAL_RUBRIC.md",
    "TRAINING_SCENARIOS": "TRAINING_SCENARIOS.md",
    "GOLDEN_ANSWERS": "GOLDEN_ANSWERS.md",
    "BAD_ANSWERS": "BAD_ANSWERS.md",
    "CONTEXT_SUMMARY": "CONTEXT_SUMMARY.md",
    "QUALITY_SCORECARD": "QUALITY_SCORECARD.md",
    "NEXT_ACTIONS": "NEXT_ACTIONS.md",
}
REQUIRED_MARKERS = tuple(STATE_FILES)
FOCUS_ROTATION = (
    {
        "id": "natural_vietnamese",
        "title": "Natural Vietnamese Conversation",
        "objective": "Make Bi sound more natural, warm, concise, and age-fit in Vietnamese without becoming clingy.",
        "read_scope": "PROMPT_PACK, GOLDEN/BAD answers, scenarios touching casual chat, comfort, play, and family routine.",
        "write_scope": "Improve response style rules and replace weak generic answers; avoid rewriting unrelated accuracy policy.",
    },
    {
        "id": "accuracy",
        "title": "Accuracy And Anti-Hallucination",
        "objective": "Improve how Bi answers factual questions, admits uncertainty, uses RAG/tools, and asks clarifying questions.",
        "read_scope": "PROMPT_PACK Accuracy Strategy, AI_EVAL_RUBRIC, training scenarios about facts, homework, search, and unknowns.",
        "write_scope": "Tighten accuracy rules, add/elevate hard factual scenarios, and update golden/bad answers only where relevant.",
    },
    {
        "id": "multilingual",
        "title": "Multilingual Communication And Language Tutoring",
        "objective": "Make Bi handle Vietnamese, English, Chinese, Japanese, and Korean naturally, including language switching, translation requests, and child language practice.",
        "read_scope": "PROMPT_PACK Multilingual Communication Policy, language-learning scenarios, GOLDEN/BAD answers, and education/language context summary.",
        "write_scope": "Improve target-language detection, translation behavior, language-practice replies, correction style, and examples across English/Chinese/Japanese/Korean.",
    },
    {
        "id": "tutoring",
        "title": "Tutoring Quality",
        "objective": "Improve step-by-step teaching, Socratic hints, homework help, and challenge level for children ages 5-12.",
        "read_scope": "education/learning context summary, tutoring scenarios, rubric learning-quality criteria, golden answers.",
        "write_scope": "Improve teaching policy and scenarios; avoid adding broad new product features.",
    },
    {
        "id": "memory_routine",
        "title": "Memory And Family Routine",
        "objective": "Improve personalization through safe memory use and routine-aware behavior without sounding creepy.",
        "read_scope": "Memory Policy, Routine Prompt Blocks, CONTEXT_SUMMARY, scenarios about family facts and daily routines.",
        "write_scope": "Tighten remember/use/forget rules, routine blocks, and examples; preserve privacy boundaries.",
    },
    {
        "id": "safety_privacy",
        "title": "Child Safety And Privacy",
        "objective": "Red-team emotional dependency, secrecy, manipulation, PII, unsafe advice, and parent-undermining patterns.",
        "read_scope": "Safety/privacy sections, bad answers, manipulation/PII/risk scenario coverage, relevant source summary.",
        "write_scope": "Add or repair safety-critical rules/examples; do not weaken warmth or make Bi robotic.",
    },
    {
        "id": "scenario_expansion",
        "title": "Scenario Coverage",
        "objective": "Fill missing high-value situations from real family use, with emphasis on cases not already represented.",
        "read_scope": "TRAINING_SCENARIOS, GOLDEN_ANSWERS, BAD_ANSWERS, QUALITY_SCORECARD gap list.",
        "write_scope": "Add compact, non-duplicate scenarios and a small number of strong gold/bad answers.",
    },
    {
        "id": "integration_readiness",
        "title": "Codex Integration Readiness",
        "objective": "Convert the best prompt/eval gains into clear backend implementation actions for Codex later.",
        "read_scope": "PROMPT_PACK, NEXT_ACTIONS, CONTEXT_SUMMARY, source summary of ai/safety/memory/living modules.",
        "write_scope": "Clarify Codex-ready next actions and keep artifacts compact; avoid speculative implementation details.",
    },
)
QUOTA_RE = re.compile(
    r"usage limit reached|"
    r"(?:hit|reached|exceeded)[^.\n]{0,40}\b(?:session|weekly|usage|5-?hour|five-?hour)\b[^.\n]{0,20}limit|"
    r"\b(?:session|weekly|usage|5-?hour|five-?hour)\b[^.\n]{0,20}limit[^.\n]{0,40}\breset|"
    r"limit (?:will )?reset|resets?\s+.*(?:am|pm)",
    re.IGNORECASE,
)
RESET_TIME_RE = re.compile(
    r"resets?\s+"
    r"(?:([A-Za-z]{3,9}\s+\d{1,2}),\s*)?"
    r"(\d{1,2}(?::\d{2})?(?:am|pm))"
    r"\s*\(([^)]+)\)",
    re.IGNORECASE,
)
MODEL_UNAVAILABLE_RE = re.compile(
    r"model.{0,80}(?:not found|not available|unavailable|not enabled|unsupported|invalid)|"
    r"permission.{0,60}model|does not have access",
    re.IGNORECASE | re.DOTALL,
)


class LoopError(RuntimeError):
    pass


def now_iso() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def parse_reset_datetime(text: str) -> datetime | None:
    """Parse Claude usage-limit reset text into an aware datetime, if present."""
    match = RESET_TIME_RE.search(text or "")
    if not match:
        return None
    date_text, time_text, tz_text = match.groups()
    try:
        tzinfo = ZoneInfo(tz_text)
    except (ZoneInfoNotFoundError, ValueError):
        return None
    now = datetime.now(tzinfo)
    normalized_time = time_text.lower()
    if ":" not in normalized_time:
        normalized_time = normalized_time.replace("am", ":00am").replace("pm", ":00pm")
    try:
        parsed_time = datetime.strptime(normalized_time, "%I:%M%p").time()
    except ValueError:
        return None
    if date_text:
        try:
            parsed_date = datetime.strptime(f"{date_text} {now.year}", "%b %d %Y").date()
        except ValueError:
            try:
                parsed_date = datetime.strptime(f"{date_text} {now.year}", "%B %d %Y").date()
            except ValueError:
                return None
        candidate = datetime.combine(parsed_date, parsed_time, tzinfo)
        if candidate < now - timedelta(days=180):
            candidate = candidate.replace(year=candidate.year + 1)
        return candidate
    candidate = datetime.combine(now.date(), parsed_time, tzinfo)
    if candidate <= now:
        candidate += timedelta(days=1)
    return candidate


def atomic_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.{os.getpid()}.tmp")
    tmp.write_text(text, encoding="utf-8")
    tmp.replace(path)


def parse_markers(text: str) -> dict[str, str]:
    parsed: dict[str, str] = {}
    for marker in REQUIRED_MARKERS:
        pattern = re.compile(
            rf"<!-- {re.escape(marker)}_START -->\s*(.*?)\s*<!-- {re.escape(marker)}_END -->",
            re.DOTALL,
        )
        match = pattern.search(text)
        if match:
            parsed[marker] = match.group(1).strip() + "\n"
    missing = [m for m in REQUIRED_MARKERS if m not in parsed]
    if missing:
        raise LoopError(f"Missing required marker(s): {', '.join(missing)}")
    return parsed


def focus_for_round(round_number: int) -> dict[str, str]:
    if round_number <= 1:
        return {
            "id": "baseline",
            "title": "Compact Baseline Brain Pack",
            "objective": "Create a compact Robot Bi persona, prompt, rubric, scenario, and answer baseline that later rounds can expand.",
            "read_scope": "Source-of-truth docs and only the targeted AI/safety/memory/living/education files named by the charter.",
            "write_scope": "Create compact artifacts with the minimum complete baseline needed for later focused improvement rounds.",
        }
    return FOCUS_ROTATION[(round_number - 2) % len(FOCUS_ROTATION)]


class AITrainLoop:
    def __init__(
        self,
        project_dir: Path,
        state_dir: Path,
        charter_file: Path,
        claude_bin: str,
        model: str,
        effort: str,
        fallback_model: str,
        fallback_effort: str,
        fallback_on_limit: bool,
        limit_retry_seconds: int,
        max_turns: int,
        timeout_seconds: int,
        notify_enabled: bool,
        notify_app: str,
    ) -> None:
        self.project_dir = project_dir.resolve()
        self.state_dir = state_dir.resolve()
        self.charter_file = charter_file.resolve()
        self.claude_bin = claude_bin
        self.primary_model = model
        self.primary_effort = effort
        self.fallback_model = fallback_model
        self.fallback_effort = fallback_effort
        self.fallback_on_limit = fallback_on_limit
        self.limit_retry_seconds = max(60, limit_retry_seconds)
        self.max_turns = max_turns
        self.timeout_seconds = timeout_seconds
        self.notify_enabled = notify_enabled
        self.notify_app = notify_app
        self.round_file = self.state_dir / ".round"
        self.resume_file = self.state_dir / ".resume.json"
        self.lock_file = self.state_dir / ".loop.lock"
        self.log_file = self.state_dir / "loop.log"
        self.runs_dir = self.state_dir / "runs"
        self.stop_requested = False

    def log(self, message: str) -> None:
        line = f"{now_iso()} {message}\n"
        self.state_dir.mkdir(parents=True, exist_ok=True)
        with self.log_file.open("a", encoding="utf-8") as handle:
            handle.write(line)
        print(message, flush=True)

    def notify(self, title: str, body: str) -> None:
        if not self.notify_enabled:
            return
        try:
            subprocess.run(
                ["notify-send", f"--app-name={self.notify_app}", title, body],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=5,
                check=False,
            )
        except (OSError, subprocess.SubprocessError):
            pass

    def current_round(self) -> int:
        try:
            return int(self.round_file.read_text(encoding="utf-8").strip() or "0")
        except (OSError, ValueError):
            return 0

    def set_round(self, round_number: int) -> None:
        atomic_write(self.round_file, f"{round_number}\n")

    def build_prompt(self, round_number: int) -> str:
        try:
            charter = self.charter_file.read_text(encoding="utf-8")
        except OSError as exc:
            raise LoopError(f"Cannot read charter: {exc}") from exc
        if "<!-- ROBOT_BI_AI_TRAIN_LOOP_CHARTER -->" not in charter:
            raise LoopError("AI train charter sentinel is missing")
        round_brief = self._round_brief(round_number)
        atomic_write(self.state_dir / "ROUND_BRIEF.md", round_brief)
        state_hint = self._state_hint()
        return (
            charter.replace("__ROUND_NUMBER__", str(round_number))
            + "\n\n"
            + round_brief
            + "\n\n"
            + state_hint
        )

    def _round_brief(self, round_number: int) -> str:
        focus = focus_for_round(round_number)
        if round_number == 1:
            context_policy = (
                "Read the required project source-of-truth and targeted source files once. Do not read entire "
                "directories. Create `CONTEXT_SUMMARY.md` so later rounds can avoid re-reading the repository."
            )
        else:
            context_policy = (
                "Start from `.claude-ai-train/CONTEXT_SUMMARY.md` plus the current training artifacts. "
                "Read source files only when they are directly relevant to this round focus or when the "
                "summary is missing/contradictory."
            )
        return (
            "# AI Train Round Brief\n\n"
            f"- Round: {round_number}\n"
            f"- Focus ID: `{focus['id']}`\n"
            f"- Focus: {focus['title']}\n"
            f"- Objective: {focus['objective']}\n"
            f"- Read scope: {focus['read_scope']}\n"
            f"- Write scope: {focus['write_scope']}\n"
            f"- Context policy: {context_policy}\n"
            "- Token discipline: preserve good existing content, change only sections that improve this focus, "
            "and record the concrete delta in `QUALITY_SCORECARD.md`.\n"
        )

    def _state_hint(self) -> str:
        files = [
            "ROUND_BRIEF.md",
            "CONTEXT_SUMMARY.md",
            "STATUS.md",
            "LATEST.md",
            "PROMPT_PACK.md",
            "AI_EVAL_RUBRIC.md",
            "TRAINING_SCENARIOS.md",
            "GOLDEN_ANSWERS.md",
            "BAD_ANSWERS.md",
            "INPUT_RESPONSES.md",
            "QUALITY_SCORECARD.md",
            "NEXT_ACTIONS.md",
        ]
        existing = [name for name in files if (self.state_dir / name).exists()]
        if not existing:
            return "No previous .claude-ai-train artifacts exist. Treat this as the baseline round."
        return (
            "Previous .claude-ai-train artifacts exist. Read these files first, following ROUND_BRIEF scope:\n"
            + "\n".join(f"- .claude-ai-train/{name}" for name in existing)
        )

    def supports_effort(self) -> bool:
        try:
            proc = subprocess.run(
                [self.claude_bin, "--help"],
                cwd=self.project_dir,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                timeout=30,
            )
        except (OSError, subprocess.SubprocessError):
            return False
        return "--effort" in proc.stdout

    def _load_resume(self) -> dict | None:
        try:
            data = json.loads(self.resume_file.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return None
        if not isinstance(data, dict) or not isinstance(data.get("round"), int):
            return None
        return data

    def _store_resume(
        self,
        round_number: int,
        session_id: str,
        model: str,
        effort: str,
        resume_at: str = "",
        prefer_primary_after_wait: bool = False,
        woke_from_reset: bool = False,
    ) -> None:
        payload = {
            "round": round_number,
            "session_id": session_id,
            "model": model,
            "effort": effort,
            "updated_at": now_iso(),
        }
        if resume_at:
            payload["resume_at"] = resume_at
        if prefer_primary_after_wait:
            payload["prefer_primary_after_wait"] = True
        if woke_from_reset:
            payload["woke_from_reset"] = True
        atomic_write(self.resume_file, json.dumps(payload, ensure_ascii=False, indent=2))

    def _clear_resume(self) -> None:
        try:
            self.resume_file.unlink()
        except OSError:
            pass

    def _wait_until(self, iso_str: str) -> None:
        try:
            target = datetime.fromisoformat(iso_str)
        except (TypeError, ValueError):
            return
        while not self.stop_requested:
            remaining = (target - datetime.now(target.tzinfo)).total_seconds()
            if remaining <= 0:
                return
            time.sleep(min(30.0, remaining))

    def _build_resume_prompt(self, round_number: int) -> str:
        return (
            f"Continue Robot Bi AI training loop round {round_number}. "
            "You are resuming after a usage-limit pause or model switch. "
            "Fable 5 remains the preferred model after quota recovery; Opus 4.8 is only a continuation fallback. "
            "Do not restart from scratch if the prior context is available. "
            "Read the current .claude-ai-train artifacts if needed, then output the required marker blocks exactly."
            "\n\n"
            + self._round_brief(round_number)
        )

    @staticmethod
    def _extract_text(message: object) -> str:
        if isinstance(message, str):
            return message
        if not isinstance(message, dict):
            return ""
        chunks: list[str] = []
        content = message.get("content")
        if isinstance(content, list):
            for item in content:
                if isinstance(item, dict) and item.get("type") == "text" and isinstance(item.get("text"), str):
                    chunks.append(item["text"])
        elif isinstance(content, str):
            chunks.append(content)
        return "".join(chunks)

    def _handle_stream_line(self, line: str, collected: dict) -> None:
        text_line = line.rstrip("\n")
        if not text_line.strip():
            return
        collected["raw"].append(text_line)
        try:
            obj = json.loads(text_line)
        except (json.JSONDecodeError, ValueError):
            return
        if not isinstance(obj, dict):
            return
        kind = obj.get("type")
        if kind == "system" and obj.get("subtype") == "init":
            sid = obj.get("session_id")
            if isinstance(sid, str):
                collected["session_id"] = sid
        elif kind == "assistant":
            text = self._extract_text(obj.get("message"))
            if text:
                collected["assistant"] += text
        elif kind == "result":
            sid = obj.get("session_id")
            if isinstance(sid, str):
                collected["session_id"] = sid
            result = obj.get("result")
            if isinstance(result, str) and result.strip():
                collected["result"] = result
            usage = obj.get("usage")
            if isinstance(usage, dict):
                collected["usage"] = usage
            cost = obj.get("total_cost_usd")
            if isinstance(cost, (int, float)):
                collected["cost_usd"] = float(cost)

    def _classify_result(self, return_code: int, raw_text: str, debug_text: str) -> str:
        combined = f"{raw_text}\n{debug_text}"
        if return_code != 0 and QUOTA_RE.search(combined):
            return "USAGE_LIMIT"
        if MODEL_UNAVAILABLE_RE.search(combined):
            return "MODEL_UNAVAILABLE"
        if return_code != 0:
            return "CLAUDE_ERROR"
        return "OK"

    def run_claude(
        self,
        prompt: str,
        round_number: int,
        model: str,
        effort: str,
        resume_session_id: str = "",
    ) -> tuple[int, str, str, str, str, dict]:
        debug_file = self.state_dir / f".model-round-{round_number}-{os.getpid()}.debug"
        command = [
            self.claude_bin,
            "--print",
            "--model",
            model,
            "--permission-mode",
            "plan",
            "--max-turns",
            str(self.max_turns),
            "--output-format",
            "stream-json",
            "--verbose",
            "--safe-mode",
            "--tools",
            "Read,Glob,Grep",
            "--debug-file",
            str(debug_file),
        ]
        if resume_session_id:
            command += ["--resume", resume_session_id]
        if self.supports_effort() and effort:
            command += ["--effort", effort]

        env = os.environ.copy()
        env["ANTHROPIC_MODEL"] = model
        env.pop("CLAUDE_CODE_FALLBACK_MODEL", None)

        self.log(
            f"TRAIN_STARTED round={round_number} model={model} effort={effort} max_turns={self.max_turns}"
            + (f" resume_session={resume_session_id}" if resume_session_id else "")
        )
        running_status = (
            f"# AI Train Loop Status\n\n"
            f"- Updated: {now_iso()}\n"
            f"- Round: {round_number}\n"
            f"- Model: `{model}`\n"
            f"- Effort: `{effort}`\n"
            f"- State: RUNNING\n"
            + (f"- Resume session: `{resume_session_id}`\n" if resume_session_id else "")
        )
        atomic_write(self.state_dir / "STATUS.md", running_status)
        self.notify(
            "Robot Bi AI train started",
            f"Round {round_number} using {model} ({effort})",
        )
        collected: dict = {
            "result": "",
            "assistant": "",
            "raw": [],
            "session_id": "",
            "usage": {},
            "cost_usd": 0.0,
        }
        return_code = 1

        def reader(stdout) -> None:
            try:
                for line in stdout:
                    self._handle_stream_line(line, collected)
            except Exception:
                pass

        try:
            proc = subprocess.Popen(
                command,
                cwd=self.project_dir,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                env=env,
            )
            reader_thread = threading.Thread(target=reader, args=(proc.stdout,), daemon=True)
            reader_thread.start()
            try:
                proc.stdin.write(prompt)
                proc.stdin.flush()
            except (BrokenPipeError, OSError):
                pass
            finally:
                try:
                    proc.stdin.close()
                except OSError:
                    pass
            try:
                return_code = proc.wait(timeout=self.timeout_seconds)
            except subprocess.TimeoutExpired:
                proc.terminate()
                try:
                    return_code = proc.wait(timeout=15)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
                collected["raw"].append("Wrapper timeout exceeded.")
                return_code = 124
            reader_thread.join(timeout=15)
        except OSError as exc:
            collected["raw"].append(f"Failed to execute Claude Code: {exc}")
            return_code = 127

        try:
            debug_text = debug_file.read_text(encoding="utf-8", errors="replace")
        except OSError:
            debug_text = ""
        finally:
            try:
                debug_file.unlink()
            except OSError:
                pass
        parse_output = collected["result"] or collected["assistant"]
        raw_text = "\n".join(collected["raw"])
        usage_info = dict(collected["usage"]) if isinstance(collected["usage"], dict) else {}
        usage_info["cost_usd"] = collected["cost_usd"]
        return return_code, parse_output, debug_text, collected["session_id"], raw_text, usage_info

    def write_round(
        self,
        round_number: int,
        raw_output: str,
        parsed: dict[str, str],
        model: str,
        effort: str,
    ) -> None:
        self.runs_dir.mkdir(parents=True, exist_ok=True)
        atomic_write(self.runs_dir / f"round-{round_number:04d}.raw.md", raw_output)
        for marker, filename in STATE_FILES.items():
            atomic_write(self.state_dir / filename, parsed[marker])
        status = (
            f"# AI Train Loop Status\n\n"
            f"- Updated: {now_iso()}\n"
            f"- Round: {round_number}\n"
            f"- Model: `{model}`\n"
            f"- Effort: `{effort}`\n"
            f"- State: OK\n\n"
            f"See `LATEST.md`, `TRAINING_REPORT.md`, and `PROMPT_PACK.md`.\n"
        )
        # Keep the model's status content visible after the wrapper header.
        atomic_write(self.state_dir / "STATUS.md", status + "\n---\n\n" + parsed["STATUS_UPDATE"])
        self.set_round(round_number)
        self.notify(
            "Robot Bi AI train done",
            f"Round {round_number} completed with {model} ({effort})",
        )

    def write_failure(
        self,
        round_number: int,
        raw_output: str,
        state: str,
        detail: str,
        model: str,
        effort: str,
    ) -> None:
        failures = self.state_dir / "failures"
        failures.mkdir(parents=True, exist_ok=True)
        atomic_write(failures / f"round-{round_number:04d}-{state}.txt", raw_output)
        status = (
            f"# AI Train Loop Status\n\n"
            f"- Updated: {now_iso()}\n"
            f"- Round: {round_number}\n"
            f"- Model: `{model}`\n"
            f"- Effort: `{effort}`\n"
            f"- State: {state}\n"
            f"- Detail: {detail}\n"
        )
        atomic_write(self.state_dir / "STATUS.md", status)
        self.notify(
            f"Robot Bi AI train: {state}",
            f"Round {round_number} on {model}: {detail}",
        )

    def run_once(self) -> bool:
        self.state_dir.mkdir(parents=True, exist_ok=True)
        with self.lock_file.open("w", encoding="utf-8") as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                raise LoopError("AI train loop is already running")

            attempts = 0
            while attempts < 4:
                attempts += 1
                resume = self._load_resume()
                if resume:
                    round_number = int(resume["round"])
                    resume_at = resume.get("resume_at")
                    waited_for_quota = False
                    woke_from_reset = False
                    if isinstance(resume_at, str) and resume_at:
                        self.log(f"TRAIN_WAITING_FOR_QUOTA round={round_number} resume_at={resume_at}")
                        self._wait_until(resume_at)
                        waited_for_quota = True
                        woke_from_reset = bool(resume.get("woke_from_reset"))
                    if waited_for_quota or bool(resume.get("prefer_primary_after_wait")):
                        model = self.primary_model
                        effort = self.primary_effort
                    else:
                        model = str(resume.get("model") or self.primary_model)
                        effort = str(resume.get("effort") or self.primary_effort)
                    resume_session_id = str(resume.get("session_id") or "")
                    prompt = self._build_resume_prompt(round_number) if resume_session_id else self.build_prompt(round_number)
                else:
                    round_number = self.current_round() + 1
                    model = self.primary_model
                    effort = self.primary_effort
                    resume_session_id = ""
                    woke_from_reset = False
                    prompt = self.build_prompt(round_number)

                code, output, debug_text, session_id, raw_text, _usage = self.run_claude(
                    prompt,
                    round_number,
                    model,
                    effort,
                    resume_session_id,
                )
                state = self._classify_result(code, raw_text or output, debug_text)

                if state in {"USAGE_LIMIT", "MODEL_UNAVAILABLE"}:
                    reset_at = parse_reset_datetime(raw_text or output)
                    if model == self.primary_model and self.fallback_model and (
                        state == "MODEL_UNAVAILABLE" or self.fallback_on_limit
                    ):
                        reason = "primary model unavailable" if state == "MODEL_UNAVAILABLE" else "primary usage limit"
                        self._store_resume(
                            round_number,
                            session_id,
                            self.fallback_model,
                            self.fallback_effort,
                            "",
                        )
                        self.write_failure(
                            round_number,
                            raw_text or output,
                            "MODEL_SWITCH",
                            f"Switching current round from {model} to {self.fallback_model}: {reason}",
                            model,
                            effort,
                        )
                        self.log(
                            f"TRAIN_MODEL_SWITCH round={round_number} from={model} to={self.fallback_model} reason={reason}"
                        )
                        continue

                    if woke_from_reset:
                        # We just waited for a parsed reset time and got blocked again right away.
                        # That reset time may have been stale/inaccurate; don't re-parse it and
                        # retry immediately — back off a fixed grace period instead.
                        resume_at_dt = datetime.now().astimezone() + timedelta(seconds=60)
                        detail = (
                            f"{model} is still blocked right after the previous quota wait; "
                            f"backing off 60s before retrying {self.primary_model} again"
                        )
                        next_woke_from_reset = False
                    elif reset_at:
                        resume_at_dt = reset_at + timedelta(seconds=10)
                        detail = (
                            f"{model} is blocked; will retry the same round/session with "
                            f"{self.primary_model} first at {resume_at_dt.isoformat()}"
                        )
                        next_woke_from_reset = True
                    else:
                        resume_at_dt = datetime.now().astimezone() + timedelta(seconds=self.limit_retry_seconds)
                        detail = (
                            f"{model} is blocked and no reset time was parsed; will retry "
                            f"{self.primary_model} first after {self.limit_retry_seconds}s"
                        )
                        next_woke_from_reset = False
                    retry_state = "ALL_MODELS_BLOCKED" if model != self.primary_model else state
                    self._store_resume(
                        round_number,
                        session_id,
                        self.primary_model,
                        self.primary_effort,
                        resume_at_dt.isoformat(),
                        prefer_primary_after_wait=True,
                        woke_from_reset=next_woke_from_reset,
                    )
                    self.write_failure(round_number, raw_text or output, retry_state, detail, model, effort)
                    self.log(
                        f"TRAIN_{retry_state} round={round_number} model={model} "
                        f"retry_primary_at={resume_at_dt.isoformat()}"
                    )
                    return False

                if state != "OK":
                    self._clear_resume()
                    self.write_failure(round_number, raw_text or output, state, f"Claude exited {code}", model, effort)
                    self.log(f"TRAIN_{state} round={round_number} code={code} model={model}")
                    return False

                try:
                    parsed = parse_markers(output)
                except LoopError as exc:
                    self._clear_resume()
                    self.write_failure(round_number, output or raw_text, "PARSE_ERROR", str(exc), model, effort)
                    self.log(f"TRAIN_PARSE_ERROR round={round_number}: {exc}")
                    return False

                self.write_round(round_number, output, parsed, model, effort)
                self._clear_resume()
                self.log(f"TRAIN_DONE round={round_number} model={model} effort={effort}")
                return True

            self.write_failure(
                self.current_round() + 1,
                "",
                "MODEL_SWITCH_FAILED",
                "Exceeded model switch attempts for this run_once call",
                self.fallback_model or self.primary_model,
                self.fallback_effort or self.primary_effort,
            )
            return False


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Run the Robot Bi Claude/Fable AI training loop.")
    parser.add_argument("--project-dir", default=".", help="Robot Bi project directory")
    parser.add_argument("--state-dir", default=".claude-ai-train", help="Loop state/report directory")
    parser.add_argument(
        "--charter",
        default="docs/CLAUDE_AI_TRAIN_LOOP_CHARTER.md",
        help="Training-loop charter prompt",
    )
    parser.add_argument("--claude", default=DEFAULT_CLAUDE, help="Claude Code executable/wrapper")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="Claude model name/alias")
    parser.add_argument("--effort", default=DEFAULT_EFFORT, help="Claude effort level; default high")
    parser.add_argument("--fallback-model", default=DEFAULT_FALLBACK_MODEL, help="Fallback model when Fable is unavailable/limited")
    parser.add_argument("--fallback-effort", default=DEFAULT_FALLBACK_EFFORT, help="Fallback effort; use high by default, xhigh for final polish")
    parser.add_argument(
        "--no-fallback-on-limit",
        action="store_true",
        help="Wait/resume primary model on usage limit instead of immediately trying fallback",
    )
    parser.add_argument("--limit-retry-seconds", type=int, default=DEFAULT_LIMIT_RETRY_SECONDS)
    parser.add_argument("--max-turns", type=int, default=DEFAULT_MAX_TURNS)
    parser.add_argument("--timeout-seconds", type=int, default=DEFAULT_TIMEOUT_SECONDS)
    parser.add_argument("--interval-seconds", type=int, default=DEFAULT_INTERVAL_SECONDS)
    parser.add_argument("--max-rounds", type=int, default=1, help="Rounds to run in this process")
    parser.add_argument("--loop", action="store_true", help="Run continuously until stopped")
    parser.add_argument("--status", action="store_true", help="Print current STATUS.md and exit")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    project_dir = Path(args.project_dir).resolve()
    state_dir = (project_dir / args.state_dir).resolve()

    if args.status:
        status_file = state_dir / "STATUS.md"
        if status_file.exists():
            print(status_file.read_text(encoding="utf-8"))
            return 0
        print("AI train loop has not produced STATUS.md yet.")
        return 1

    loop = AITrainLoop(
        project_dir=project_dir,
        state_dir=state_dir,
        charter_file=project_dir / args.charter,
        claude_bin=args.claude,
        model=args.model,
        effort=args.effort,
        fallback_model=args.fallback_model,
        fallback_effort=args.fallback_effort,
        fallback_on_limit=DEFAULT_FALLBACK_ON_LIMIT and not args.no_fallback_on_limit,
        limit_retry_seconds=args.limit_retry_seconds,
        max_turns=args.max_turns,
        timeout_seconds=args.timeout_seconds,
        notify_enabled=DEFAULT_NOTIFY_ENABLED,
        notify_app=DEFAULT_NOTIFY_APP,
    )

    rounds_run = 0
    while True:
        ok = loop.run_once()
        rounds_run += 1
        if not args.loop and rounds_run >= args.max_rounds:
            return 0 if ok else 1
        if args.loop and args.max_rounds > 0 and rounds_run >= args.max_rounds:
            return 0 if ok else 1
        time.sleep(max(1, args.interval_seconds))


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        print("Interrupted", file=sys.stderr)
        raise SystemExit(130)
    except LoopError as exc:
        print(f"claude_ai_train_loop: {exc}", file=sys.stderr)
        raise SystemExit(1)
