#!/usr/bin/env python3
"""Narrow command-line bridge to the official Higgsfield Python SDK."""
import argparse
import json
from pathlib import Path
from uuid import UUID

import higgsfield_client


def request_id(value: str) -> str:
    try:
        return str(UUID(value))
    except ValueError as error:
        raise argparse.ArgumentTypeError("request ID must be a UUID") from error


def main() -> None:
    parser = argparse.ArgumentParser(description="Use the official Higgsfield API client.")
    commands = parser.add_subparsers(dest="command", required=True)

    submit = commands.add_parser("submit", help="submit one request JSON file")
    submit.add_argument("--request", type=Path, required=True)

    status = commands.add_parser("status", help="check a known request ID")
    status.add_argument("--request-id", type=request_id, required=True)

    result = commands.add_parser("result", help="wait for and retrieve a known request ID")
    result.add_argument("--request-id", type=request_id, required=True)

    args = parser.parse_args()
    client = higgsfield_client.SyncClient()

    if args.command == "submit":
        request = json.loads(args.request.read_text(encoding="utf-8"))
        if not isinstance(request, dict) or set(request) != {"model", "arguments"}:
            parser.error("request file must contain only model and arguments")
        model, arguments = request["model"], request["arguments"]
        if not isinstance(model, str) or not model.strip() or not isinstance(arguments, dict):
            parser.error("model must be a non-empty string and arguments must be an object")
        controller = client.submit(model, arguments=arguments)
        print(json.dumps({"request_id": controller.request_id}))
    elif args.command == "status":
        value = client.status(request_id=args.request_id)
        states = {
            "Queued": "queued",
            "InProgress": "in_progress",
            "Completed": "completed",
            "Failed": "failed",
            "NSFW": "nsfw",
            "Cancelled": "cancelled",
        }
        name = type(value).__name__
        if name not in states:
            raise RuntimeError(f"Unknown Higgsfield request status: {name}")
        print(json.dumps({"request_id": args.request_id, "status": states[name]}))
    else:
        print(json.dumps(client.result(request_id=args.request_id)))


if __name__ == "__main__":
    main()
