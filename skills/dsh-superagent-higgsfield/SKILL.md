---
name: dsh-superagent-higgsfield
description: Generate requested images and videos through Higgsfield Cloud's official API and Python SDK.
---

# Higgsfield API

Use this skill only when a person asks to generate or edit an image or video with Higgsfield. Setup, research, and advice do not authorize a billable generation.

## Before submitting

- Read the current Higgsfield Cloud API reference for the requested image or video task. Use its model identifier, required inputs, constraints, and current pricing; do not guess model-specific fields or substitute an unofficial web API.
- Preserve the requested model, prompt, references, aspect ratio, duration, and output count. If a necessary choice is missing, ask through the normal ticket flow before generating.
- Use `higgsfield-api` to run the installed `higgsfield-client` SDK through its submit/status/result commands. If it reports missing credentials or an SDK environment, stop and point the operator to the Higgsfield API setup in `docs/006-deployment.md`. Never inspect, print, copy, or commit the credentials file or environment values.
- A clear request to generate authorizes that requested count and scope. Do not generate exploratory variants or require the person to approve the same request again. Report documented pricing when available; distinguish an estimate from the final charge.

## Generate and deliver

- Keep request inputs and non-secret job metadata under `work/higgsfield/`; save completed media under `outputs/higgsfield/`. Never put credentials in either directory.
- Put exactly `model` and `arguments` in a JSON request file, then call `higgsfield-api submit --request <file>` once. Record its request ID and use `higgsfield-api status --request-id <id>` or `higgsfield-api result --request-id <id>` to resume. The SDK may retry some transient HTTP responses internally; never manually repeat a submit after an error or timeout. If no ID was returned, report the outcome as uncertain and stop rather than risk a duplicate charge.
- Download and inspect the completed output before reporting it. Include the output paths, model/settings, request IDs, and any documented cost information in the handoff. Do not claim completion when only a remote URL or an estimate is available.
