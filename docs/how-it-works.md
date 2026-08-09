# How Kikiam — Agentic Engineering Dashboard Works

This guide traces the core execution paths, operational lifecycles, and design boundaries in `Kikiam--Agentic-Engineering-Dashboard`.

## System Summary

Interactive React 19 + TypeScript control plane for autonomous AI agents, KIKIAM HARNESS governance, workflows, knowledge, lab benchmarks, and engineering memory.

## Local Dev & Typecheck Workflow

Install with `npm install`, copy `.env.example` to `.env` if needed, run `npm run dev` (`http://localhost:3000`), and verify types via `npm run lint`.

## Project Slice Verification Workflow

Open a project in `ProjectDetailView` -> Inspect active `Slice` tasks -> Review `Build`/`Tests`/`Runtime`/`Review`/`Security` gates -> Promote slice to `DONE`.

## Agent Role Assignment Workflow

Select an `AgentEntity` in `AgentsView` -> Pair with a `PromptTemplate` -> Map to a HARNESS role via `ROLE_MAPPINGS` -> Attach to a `WorkflowItem`.

## Harness Context Export Workflow

Navigate to `HarnessView` -> `export` sub-section -> Assemble canonical doctrine, lifecycle, and UI rules -> Copy/export for an external AI session.

## Lab Experiment to Memory Loop

Run a `LabExperiment` -> Record `BenchmarkRun` metrics -> Capture findings as a `MemoryRecord` lesson -> Update `PROMPT_LIBRARY` or `ENGINEERING_STACK`.

## Command Palette Power-User Flow

Invoke `CommandPalette` from any screen to jump directly to a workspace, project detail, or HARNESS sub-section without leaving the keyboard.

## Backend API Transition Plan

Replace static `src/data/*.ts` imports with async repository hooks backed by Express or NestJS endpoints while keeping `src/types/index.ts` unchanged.
