#!/usr/bin/env python3
"""AI-as-tester harness for BriefReady via NVIDIA NIM (Qwen3.5-35B-A3B).

Stdlib only. Needs a key: env NVIDIA_API_KEY, or ~/.config/nvidia/key (0600).
Model id via env NIM_MODEL (default below — verify with --list-models once a
key is present; NIM catalogue ids change).

Modes:
  --list-models            print NIM model ids matching qwen
  --generate N             print N adversarial client requests (JSON list)
  --judge brief.json       read a Brief JSON (from analyze()) and print
                           per-item correctness verdicts + failure notes

Design rule (invariant 1b applies to the tester too): the LLM only
GENERATES inputs and JUDGES outputs. It never writes labels into the brief.
Its verdicts are advisory — a human/engineer confirms before any tweak.
"""
import json
import os
import sys
import urllib.request

BASE = "https://integrate.api.nvidia.com/v1"
MODEL = os.environ.get("NIM_MODEL", "qwen/qwen4-35b-a3b")  # verified in NIM catalogue 22 Dec (/v1/models)


def api_key() -> str:
    key = os.environ.get("NVIDIA_API_KEY", "").strip()
    if key:
        return key
    path = os.path.expanduser("~/.config/nvidia/key")
    if os.path.exists(path):
        return open(path).read().strip()
    sys.exit("No NIM key. Set NVIDIA_API_KEY or write ~/.config/nvidia/key (chmod 600).")


def call(path: str, payload: dict | None = None) -> dict:
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(payload).encode() if payload else None,
        headers={"Authorization": f"Bearer {api_key()}", "Content-Type": "application/json"},
        method="POST" if payload else "GET",
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def chat(prompt: str) -> str:
    out = call("/chat/completions", {
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.7,
        "max_tokens": 2000,
    })
    return out["choices"][0]["message"]["content"]


def generate(n: int) -> None:
    prompt = (
        f"Write {n} realistic but adversarial client project requests a freelancer might receive "
        "via chat/email/WhatsApp. Mix: Hinglish/Tanglish roman script, vague budgets ('around 10k'), "
        "relative deadlines, contradictions, self-corrections ('actually 8 pages'), emoji, "
        "rambling emails with the real ask buried, numbers as words. "
        "Output ONLY a JSON array of strings, no commentary."
    )
    print(chat(prompt))


def judge(path: str) -> None:
    brief = json.load(open(path))
    items = "\n".join(
        f"- {i['id']} [{i['label']}] {i['title']} :: {i['reason']}" for i in brief["items"]
    )
    prompt = (
        "You are an adversarial tester for a brief-extraction tool. The tool labelled each item "
        "Confirmed/Unclear/Missing from this client request. For EVERY item say CORRECT or WRONG "
        "and one line why. Flag any requirement the tool missed entirely, and any Confirmed item "
        "not actually stated in the request.\n\nREQUEST:\n" + brief["request"] +
        f"\n\nITEMS:\n{items}\n\nOutput a JSON array of {{\"id\":...,\"verdict\":\"CORRECT|WRONG\","
        "\"why\":...}} plus a final {\"id\":\"_missed\",\"verdict\":\"WRONG\",\"why\":...} per missed requirement."
    )
    print(chat(prompt))


def main() -> None:
    args = sys.argv[1:]
    if "--list-models" in args:
        out = call("/models")
        for m in out.get("data", []):
            if "qwen" in m.get("id", "").lower():
                print(m["id"])
    elif "--generate" in args:
        generate(int(args[args.index("--generate") + 1]))
    elif "--judge" in args:
        judge(args[args.index("--judge") + 1])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
