<div align="center">
 


# AI Study Assistant

**[Live Demo](https://aistudyassistant-eosin.vercel.app)**
 
### Intelligent Document Understanding & Conversational AI

An AI-powered study assistant designed to transform study materials into interactive knowledge using Large Language Models, semantic search and Retrieval-Augmented Generation.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036?style=for-the-badge&logoColor=white)

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![AI](https://img.shields.io/badge/AI-Generative%20AI-blueviolet)
![RAG](https://img.shields.io/badge/Architecture-RAG-blue)
![Backend](https://img.shields.io/badge/API-REST-green)

[Overview](#overview) •
[Features](#features) •
[Architecture](#system-architecture) •
[RAG Pipeline](#rag-pipeline) •
[Installation](#installation) •
[Roadmap](#development-roadmap)

</div>

---

## Overview

AI Study Assistant is a full-stack Generative AI application designed to help students and developers interact with educational documents through natural language.

The application combines document processing, vector embeddings, semantic retrieval and Large Language Models to generate contextual responses supported by relevant source material.

### Project Objectives

- Simplify information retrieval from large documents.
- Enable conversational interaction with study materials.
- Generate context-aware answers using external knowledge.
- Improve answer reliability through document grounding.
- Explore practical applications of Generative AI and RAG.

> **Development status**
>
> This project is under active development. The **implemented**
> Phase 1 application is a Groq-powered conversational chat with
> separate in-memory sessions. Many diagrams describe the intended
> RAG, agent and MCP architecture and should be read as planned
> components unless identified as implemented below.

---

## Application Workflow

```mermaid
flowchart TD
    A([User]) --> B[Upload Study Material]

    B --> C{Valid Document?}

    C -->|No| D[Display Validation Error]
    D --> B

    C -->|Yes| E[Extract Text]
    E --> F[Process Document]
    F --> G[Generate Embeddings]
    G --> H[(Knowledge Base)]

    A --> I[Ask a Question]
    I --> J[Retrieve Relevant Information]

    H --> J

    J --> K{Relevant Content Found?}

    K -->|Yes| L[Generate AI Response]
    K -->|No| M[Insufficient Information]

    L --> N[Display Answer with Sources]
    N --> O([Continue Conversation])
    O --> I

    style A fill:#2563EB,color:#fff
    style B fill:#0891B2,color:#fff
    style H fill:#7C3AED,color:#fff
    style L fill:#059669,color:#fff
    style N fill:#059669,color:#fff
    style M fill:#DC2626,color:#fff
    style D fill:#DC2626,color:#fff
```

---

## Features

### Implemented in the current application

| Feature | Description |
|---------|-------------|
| AI Chat | Natural language interaction with Groq through LangChain.js |
| Conversation Memory | Separate in-memory server sessions retain recent messages |
| Markdown Responses | Assistant responses can be rendered as Markdown |
| Clear Session | A clear action removes the selected in-memory conversation |
| Loading and Error States | The UI shows request progress and safe API error messages |

### Planned features (not implemented in the current application)

| Feature | Description |
|---------|-------------|
| Document Upload | Upload PDF and text documents |
| Text Extraction | Extract readable document content |
| Semantic Search | Retrieve information based on meaning |
| Document Q&A | Ask questions about uploaded materials |
| Contextual Responses | Generate answers using retrieved information |
| Source Citations | Reference relevant document sections |
| Document Summarisation | Generate concise document summaries |
| Quiz Generation | Create questions from study materials |
| AI Agents | Select appropriate tools for user requests |
| Human-in-the-Loop | Request approval before performing actions |
| MCP Integration | Connect external tools through a standard protocol |

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React.js | Interactive user interface |
| Build Tool | Vite | Frontend development and bundling |
| Backend | Node.js | Server-side JavaScript runtime |
| API Framework | Express.js | RESTful API development |
| AI Framework | LangChain.js | LLM and retrieval orchestration |
| LLM Provider | Groq | Language model inference |
| Embeddings | Transformer-based models | Text vectorisation |
| Retrieval | Vector similarity search | Relevant context retrieval |
| Communication | HTTP / REST / JSON | Client-server interaction |
| Version Control | Git and GitHub | Source code management |

---

## System Architecture

The application follows a modular architecture that separates presentation, backend services, AI processing and knowledge retrieval.

```mermaid
flowchart TB

    subgraph Client["Presentation Layer"]
        A[React Frontend]
        B[Chat Interface]
        C[Document Upload]
        A --> B
        A --> C
    end

    subgraph Server["Backend Layer"]
        D[Express REST API]
        E[Request Validation]
        F[Document Service]
        G[Chat Service]

        D --> E
        E --> F
        E --> G
    end

    subgraph Retrieval["Retrieval Layer"]
        H[Document Loader]
        I[Text Splitter]
        J[Embedding Model]
        K[(Vector Store)]
        L[Semantic Retriever]

        H --> I
        I --> J
        J --> K
        K --> L
    end

    subgraph AI["Generative AI Layer"]
        M[Prompt Template]
        N[LangChain.js]
        O[Groq LLM]
        P[Response Processing]

        M --> N
        N --> O
        O --> P
    end

    B --> D
    C --> D
    F --> H
    G --> L
    L --> M
    G --> M
    P --> B

    style Client fill:#DBEAFE,stroke:#2563EB,color:#111827
    style Server fill:#DCFCE7,stroke:#16A34A,color:#111827
    style Retrieval fill:#F3E8FF,stroke:#9333EA,color:#111827
    style AI fill:#FFEDD5,stroke:#EA580C,color:#111827
```

---

## RAG Pipeline

Retrieval-Augmented Generation combines information retrieval with the generative capabilities of Large Language Models.

The pipeline consists of two primary stages.

### Phase 1 — Document Ingestion

```mermaid
flowchart TD

    A[PDF or TXT Document]
    B[Document Loader]
    C[Raw Text]
    D[Text Cleaning]
    E[Text Chunking]

    F1[Chunk 1]
    F2[Chunk 2]
    F3[Chunk 3]

    G[Embedding Model]

    H1[Vector 1]
    H2[Vector 2]
    H3[Vector 3]

    I[(Vector Store)]

    A --> B --> C --> D --> E

    E --> F1
    E --> F2
    E --> F3

    F1 --> G
    F2 --> G
    F3 --> G

    G --> H1
    G --> H2
    G --> H3

    H1 --> I
    H2 --> I
    H3 --> I

    style A fill:#2563EB,color:#fff
    style E fill:#0891B2,color:#fff
    style G fill:#7C3AED,color:#fff
    style I fill:#059669,color:#fff
```

| Stage | Operation |
|-------|-----------|
| Document Loading | Read uploaded files |
| Text Extraction | Extract readable content |
| Text Cleaning | Remove unnecessary formatting |
| Chunking | Divide content into smaller segments |
| Embedding | Convert text into numerical vectors |
| Indexing | Store vectors and document metadata |

### Phase 2 — Query Processing and Retrieval

```mermaid
flowchart TD

    A[User Question]
    B[Query Embedding]
    C[Similarity Search]
    D[(Vector Store)]

    E[Top-K Relevant Chunks]
    F[Context Construction]
    G[Prompt Template]
    H[Groq LLM]
    I[Generated Answer]
    J[Source References]

    A --> B --> C
    D --> C

    C --> E --> F
    F --> G
    A --> G
    G --> H --> I
    E --> J

    I --> K[Final Response]
    J --> K

    style A fill:#2563EB,color:#fff
    style D fill:#7C3AED,color:#fff
    style E fill:#0891B2,color:#fff
    style H fill:#EA580C,color:#fff
    style K fill:#059669,color:#fff
```

---

## Request and Response Sequence

The following sequence illustrates how a document-based question moves through the system.

```mermaid
sequenceDiagram
    autonumber

    actor User
    participant UI as React UI
    participant API as Express API
    participant DB as Vector Store
    participant LLM as Groq LLM

    User->>UI: Upload document
    UI->>API: Send document
    API->>API: Extract and chunk text
    API->>API: Generate embeddings
    API->>DB: Store vectors and metadata
    DB-->>API: Indexing complete
    API-->>UI: Document ready

    User->>UI: Ask a question
    UI->>API: Submit query
    API->>API: Generate query embedding

    API->>DB: Search similar vectors
    DB-->>API: Return relevant chunks

    alt Relevant context available
        API->>API: Construct grounded prompt
        API->>LLM: Send question and context
        LLM-->>API: Generated answer
        API-->>UI: Answer and sources
        UI-->>User: Display response
    else Insufficient context
        API-->>UI: Information unavailable
        UI-->>User: Request additional context
    end
```

---

## Semantic Search

Semantic search enables the system to retrieve information based on contextual similarity.

### Example

**User Query**

> How does Java support multiple inheritance?

```mermaid
flowchart TD
    A[User Query] --> B[Generate Query Vector]

    B --> C[Similarity Comparison]

    C --> D[Java Interfaces]
    C --> E[Java Inheritance]
    C --> F[Exception Handling]
    C --> G[Database Connectivity]

    D --> H[High Relevance]
    E --> H

    F --> I[Low Relevance]
    G --> I

    H --> J[Include in LLM Context]
    I --> K[Exclude from Context]

    style H fill:#16A34A,color:#fff
    style I fill:#DC2626,color:#fff
    style J fill:#2563EB,color:#fff
```

### Similarity Calculation

Cosine similarity can be used to measure the similarity between document vectors and query vectors.

$$
\text{Cosine Similarity}(A,B)=
\frac{A \cdot B}{\|A\| \|B\|}
$$

Where:

- `A` represents the query embedding.
- `B` represents a document chunk embedding.
- Higher cosine similarity indicates greater directional similarity.

The most relevant chunks are selected to construct the context provided to the language model.

---

## Example Interaction

### Uploaded Document

`Java_Programming_Notes.pdf`

### User Question

> What is the difference between an abstract class and an interface?

### Example AI Response

| Abstract Class | Interface |
|----------------|-----------|
| Can contain instance variables | Fields are implicitly public, static and final |
| Can define constructors | Cannot define constructors |
| Supports single class inheritance | Supports multiple interface implementation |
| Can contain abstract and concrete methods | Can contain abstract, default, static and private methods |

**Example Source**

- Document — Java Programming Notes
- Section — Object-Oriented Programming
- Page — 12

*This example illustrates the intended response format and is not a measured application result.*

---

## AI Agent Architecture

> Planned enhancement

The agent architecture will allow the application to select appropriate tools based on user intent.

```mermaid
flowchart TD

    A[User Request] --> B[AI Agent]
    B --> C{Select Tool}

    C -->|Question| D[Document Search]
    C -->|Summary| E[Summarisation]
    C -->|Practice| F[Quiz Generation]
    C -->|Notes| G[Study Notes Generator]

    D --> H[Tool Result]
    E --> H
    F --> H
    G --> H

    H --> I[LLM Response]
    I --> J[User Interface]

    style B fill:#7C3AED,color:#fff
    style C fill:#EA580C,color:#fff
    style H fill:#0891B2,color:#fff
    style J fill:#059669,color:#fff
```

---

## Human-in-the-Loop

> Planned enhancement

Human approval will provide users with control over actions that modify or save information.

```mermaid
flowchart TD

    A[Generate Study Notes]
    A --> B[Preview Generated Content]
    B --> C{User Approval}

    C -->|Approve| D[Save Notes]
    C -->|Reject| E[Discard Notes]
    C -->|Modify| F[Regenerate Notes]

    F --> B
    D --> G[Confirmation]
    E --> H[Action Cancelled]

    style C fill:#EA580C,color:#fff
    style D fill:#16A34A,color:#fff
    style E fill:#DC2626,color:#fff
    style F fill:#2563EB,color:#fff
```

---

## Model Context Protocol (MCP)

> Planned enhancement

MCP integration will enable standardised communication between the AI application and external tools.

```mermaid
flowchart LR

    A[AI Assistant] --> B[MCP Client]
    B <-->|JSON-RPC| C[MCP Server]

    C --> D[Document Search Tool]
    C --> E[Summary Tool]
    C --> F[Notes Tool]

    D --> G[(Knowledge Base)]
    E --> G
    F --> H[(Notes Storage)]

    style A fill:#2563EB,color:#fff
    style B fill:#0891B2,color:#fff
    style C fill:#7C3AED,color:#fff
    style G fill:#059669,color:#fff
    style H fill:#059669,color:#fff
```

---

## Project Structure

The current application structure is smaller than the intended RAG/agent architecture.

```text
ai-study-assistant/
├── backend/
│   ├── src/
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
└── README.md
```

---

## Installation

### Prerequisites

- Node.js 22+
- npm
- Git
- Groq API Key

### Clone the Repository

```bash
git clone https://github.com/Shreyansh0shah/ai-study-assistant.git
cd ai-study-assistant
```

### Install dependencies

From the project root:

```bash
npm ci
```

Create backend configuration:

```bash
cp backend/.env.example backend/.env
```

Set `GROQ_API_KEY` in `backend/.env` to a valid Groq key. The placeholder
value is rejected by the backend.

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
GROQ_BASE_URL=https://api.groq.com/openai/v1
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Start the backend and frontend in separate terminals from the project root:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

### Development URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3001 |

### Environment Variables

| Variable | Purpose |
|----------|---------|
| GROQ_API_KEY | Groq API authentication |
| GROQ_MODEL | Selected language model |
| GROQ_BASE_URL | Groq OpenAI-compatible API base URL |
| PORT | Backend server port |
| FRONTEND_URL | Allowed frontend origin |
| VITE_API_BASE_URL | Optional frontend API base URL |
| VITE_DEV_API_PROXY_TARGET | Frontend development proxy target |

Generate an API key through the [Groq Console](https://console.groq.com/keys).

Never commit API credentials or environment files containing secrets.

---

## Testing and Evaluation

The following evaluation criteria will be used to assess application quality.

| Evaluation Area | Expected Behaviour |
|-----------------|-------------------|
| Document Processing | Correctly extract document content |
| Retrieval Relevance | Retrieve relevant document sections |
| Answer Faithfulness | Generate answers supported by context |
| Citation Accuracy | Reference correct source material |
| Missing Information | Avoid unsupported answers |
| Input Validation | Reject invalid document formats |
| Error Handling | Handle API failures gracefully |
| Response Latency | Measure end-to-end response time |

### Evaluation Workflow

```mermaid
flowchart LR

    A[Test Questions] --> B[RAG Pipeline]
    B --> C[Generated Answers]
    C --> D[Evaluate Results]

    D --> E[Retrieval Quality]
    D --> F[Answer Accuracy]
    D --> G[Citation Correctness]

    E --> H[Improve Pipeline]
    F --> H
    G --> H

    H --> B

    style D fill:#7C3AED,color:#fff
    style H fill:#059669,color:#fff
```

---

## Development Roadmap

### Phase 1 — Application Foundation

- [ ] React frontend
- [ ] Express backend
- [ ] Groq API integration
- [ ] Conversational interface

### Phase 2 — Retrieval-Augmented Generation

- [ ] Document upload
- [ ] Text extraction
- [ ] Document chunking
- [ ] Vector embeddings
- [ ] Semantic search
- [ ] Source citations

### Phase 3 — Intelligent Features

- [ ] Conversation memory
- [ ] Document summarisation
- [ ] Quiz generation
- [ ] AI agents
- [ ] Tool calling
- [ ] Human-in-the-loop
- [ ] MCP integration

### Phase 4 — Application Improvements

- [ ] Hybrid search
- [ ] Reranking
- [ ] Persistent vector storage
- [ ] Authentication
- [ ] Automated testing
- [ ] Docker containerisation
- [ ] Production deployment

---

## Use Cases

- Academic examination preparation.
- Technical interview preparation.
- Programming documentation assistance.
- Interactive learning from PDF documents.
- Automated study material summarisation.
- Knowledge retrieval from personal notes.
- Conversational document exploration.

---

## Author

**Shreyansh Shah**

Full Stack Developer | Java | MERN | Generative AI

[![GitHub](https://img.shields.io/badge/GitHub-Shreyansh0shah-181717?style=for-the-badge&logo=github)](https://github.com/Shreyansh0shah)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Shreyansh_Shah-0077B5?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/shreyansh0000/)
