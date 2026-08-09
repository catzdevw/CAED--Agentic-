# Kikiam — Agentic Engineering Dashboard — Overview

> Interactive React 19 + TypeScript control plane for autonomous AI agents, KIKIAM HARNESS governance, workflows, knowledge, lab benchmarks, and engineering memory

This guide explains what **Kikiam — Agentic Engineering Dashboard** is, why it exists, what is currently implemented, and how the repository fits into its broader engineering workflow.

## Technology Stack

React 19, TypeScript 5.8, Vite 8, Tailwind CSS v4, Lucide React, Motion (Framer Motion), `@google/genai` SDK, Express 4.

## Repository Purpose

An interactive engineering control plane for managing, monitoring, and orchestrating autonomous AI agents, KIKIAM HARNESS rules, multi-agent workflows, evaluation labs, Kikademy knowledge paths, and persistent engineering memory.

## Application Shell & Navigation

Built around 10 primary `NavigationSection` workspaces (`command-center`, `projects`, `harness`, `agents`, `workflows`, `stack`, `knowledge`, `lab`, `memory`, `settings`) accessible from `Sidebar`, `Header`, and keyboard `CommandPalette`.

## Typed Domain Architecture

`src/types/index.ts` defines strongly typed domain contracts for projects, phases, slices, verification gates (`PASS`/`PENDING`/`BLOCKED`/`NOT_EVALUATED`/`FAILED`), agents, prompt templates, workflows, lab experiments, benchmarks, and memory records.

## Modular Data Layer

Nine focused datasets in `src/data/` (`projectsData`, `harnessData`, `agentsData`, `workflowsData`, `stackData`, `knowledgeData`, `labData`, `memoryData`, `settingsData`) power instant interactive exploration and cleanly separate state from UI components.

## Modern Frontend Stack

React 19 + Vite 8 + Tailwind CSS v4 + Motion animations + Lucide icons + `@google/genai` SDK support, running locally at `http://localhost:3000`.
