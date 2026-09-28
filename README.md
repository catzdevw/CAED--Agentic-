# 🤖 Agentic Engineering Dashboard

An interactive dashboard for managing, monitoring, and orchestrating autonomous AI agents, multi-agent workflows, evaluation harnesses, knowledge bases, and memory systems.

Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Framer Motion**.

---

## ✨ Features

- 🎛️ **Command Center**: Real-time overview of active agents, system status, active runs, and performance metrics.
- 🤖 **Agent Management**: Monitor agent lifecycles, execution traces, prompts, tools, and capabilities.
- 🧪 **Evaluation & Harness**: Benchmark agent models, test prompt iterations, and evaluate agent safety & accuracy.
- 📚 **Knowledge Base**: Manage RAG data sources, embeddings, vector search indexes, and context retrieval pipelines.
- 🧠 **Memory Bank**: Inspect short-term and long-term agent memories, conversation graphs, and persistent states.
- 🔄 **Workflows**: Construct and visual-trace multi-agent orchestration pipelines and task delegation trees.
- 🔬 **Lab Sandbox**: Playground to test Gemini AI models, custom agent behaviors, and tool calls interactively.
- 📁 **Projects**: Organize agents, workflows, and datasets by project workspace.
- ⚙️ **Settings & Stack**: Configure API keys, model parameters (Google GenAI / Gemini), and platform extensions.

---

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **AI Integration**: [@google/genai SDK](https://www.npmjs.com/package/@google/genai)

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kyumw3b/Kikiam--Agentic-Engineering-Dashboard.git
   cd Kikiam--Agentic-Engineering-Dashboard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional for AI integration):**
   Copy `.env.example` to `.env` and add your API key if required:
   ```bash
   cp .env.example .env
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:3000`.

---

## 📜 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server at `http://localhost:3000` |
| `npm run build` | Builds the project for production |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking |

---

## 📂 Project Structure

```
├── src/
│   ├── components/       # Modular UI components (CommandCenter, Agents, Workflows, etc.)
│   ├── data/             # Mock datasets and configuration state
│   ├── types/            # TypeScript interfaces & schema definitions
│   ├── App.tsx           # Main application entry point & routing
│   ├── main.tsx          # React DOM render root
│   └── index.css         # Global CSS & Tailwind setup
├── public/               # Static assets
├── index.html            # HTML template
├── package.json          # Project dependencies & scripts
├── tsconfig.json         # TypeScript configuration
└── vite.config.ts        # Vite build configuration
```

---

## 📝 License

This project is open-source under the MIT License.
