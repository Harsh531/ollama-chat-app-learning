# Ollama Chat Application

A real-time streaming chat application that interfaces with **Ollama** (a local LLM runtime). This project consists of a React frontend and an Express.js backend that streams responses from locally-running AI models.

---

## 📋 Project Overview

This application demonstrates:
- **Server-Sent Streaming**: Real-time streaming of AI responses using NDJSON (newline-delimited JSON)
- **React Hooks**: State management with `useState` and refs for cancellation control
- **Ollama Integration**: Direct communication with locally-running language models via the official Ollama JS library
- **CORS Support**: Cross-origin requests properly configured
- **Graceful Error Handling**: Error messages displayed in the chat interface
- **Cancellation Support**: Ability to stop ongoing streaming responses

---

## 🏗️ Project Structure

```
ollama-chat/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx        # Main chat component
│   │   ├── main.jsx       # Entry point
│   │   ├── App.css        # Application styles
│   │   ├── index.css      # Global styles
│   │   └── assets/        # Static assets
│   ├── public/            # Public assets
│   ├── package.json       # Frontend dependencies
│   ├── vite.config.js     # Vite configuration
│   ├── eslint.config.js   # ESLint rules
│   └── index.html         # HTML entry point
│
├── server/                # Express.js backend
│   ├── index.js          # Main server file with streaming endpoint
│   └── package.json      # Backend dependencies
│
└── README.md             # This file
```

---

## 🚀 Features

### Frontend (Client)
- **Real-time Chat Interface**: Display user and assistant messages
- **Streaming Responses**: Messages update in real-time as they're generated
- **Message History**: Maintains conversation history in the current session
- **Send/Stop Controls**: Send messages or cancel ongoing streaming
- **Enter to Send**: Quick message submission with Enter key
- **Visual Differentiation**: Different styling for user (blue) vs assistant (gray) messages
- **Error Display**: Inline error messages within the chat

### Backend (Server)
- **Streaming Endpoint**: `POST /api/chat/stream` for handling chat requests
- **NDJSON Response**: Each part of the stream sent as a separate JSON line
- **Model Selection**: Configurable model parameter (defaults to `gemma3:1b`)
- **Flexible Input**: Supports both message arrays and plain prompts
- **Ollama Integration**: Uses the official `ollama` JavaScript library
- **Environment Configuration**: Ollama URL and port configurable via `.env`

---

## 🛠️ Tech Stack

### Frontend
- **React** 19.2.0 - UI library
- **Vite** 7.2.4 - Build tool and dev server
- **ESLint** - Code linting

### Backend
- **Express.js** 5.1.0 - Web framework
- **Ollama** 0.6.3 - Official Ollama JavaScript client
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

---

## 📦 Installation

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **Ollama** installed and running locally (available at http://localhost:11434 by default)

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Create a `.env` file to customize settings:
   ```env
   OLLAMA_URL=http://localhost:11434
   PORT=3001
   ```

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

---

## 🎯 Usage

### Starting the Backend

```bash
cd server
npm start
```

The server will start on `http://localhost:3001` and proxy requests to Ollama at `http://localhost:11434`.

Output:
```
Server listening on http://localhost:3001
Proxying to Ollama at http://localhost:11434
```

### Starting the Frontend (Development)

```bash
cd client
npm run dev
```

The development server will typically start on `http://localhost:5173`.

Visit the URL in your browser to access the chat interface.

### Production Build

To build the frontend for production:

```bash
cd client
npm run build
```

The optimized build will be in the `dist/` directory.

---

## 🔌 API Endpoint

### POST `/api/chat/stream`

Streams chat responses as NDJSON from Ollama.

**Request Body:**
```json
{
  "model": "gemma3:1b",
  "messages": [
    { "role": "user", "content": "Hello!" },
    { "role": "assistant", "content": "Hi there!" }
  ]
}
```

Or with a simple prompt:
```json
{
  "model": "gemma3:1b",
  "prompt": "What is the capital of France?"
}
```

**Response:**
Stream of NDJSON lines, where each line is:
```json
{
  "message": {
    "role": "assistant",
    "content": "token or partial response"
  }
}
```

**Error Handling:**
- Missing `messages` or `prompt`: Returns `400 Bad Request`
- Server/Ollama error: Returns `500 Internal Server Error`
- Stream errors: Error message appended to chat in UI

---

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Ollama server URL (default: http://localhost:11434)
OLLAMA_URL=http://localhost:11434

# Express server port (default: 3001)
PORT=3001
```

### Frontend Configuration

Edit `client/src/App.jsx`:

```javascript
const API = "http://localhost:3001/api/chat/stream"; // change if backend port differs
```

Also note the default model:
```javascript
model: "gemma3:1b", // change to any available Ollama model
```

---

## 📝 Available Ollama Models

Some popular models you can use:

- `gemma3:1b` - Lightweight model (default)
- `llama2` - Meta's Llama 2
- `mistral` - Mistral 7B
- `neural-chat` - Intel's Neural Chat
- `nomic-embed-text` - Text embeddings
- `openchat` - OpenChat
- `orca-mini` - Orca Mini
- `phi` - Microsoft's Phi
- `tinyllama` - Tiny Llama
- `wizardcoder` - Wizard Coder

Pull a model with:
```bash
ollama pull llama2
```

List available models:
```bash
ollama list
```

---

## 🐛 Troubleshooting

### "Cannot connect to Ollama"
- Ensure Ollama is running: `ollama serve`
- Check `OLLAMA_URL` in backend `.env` matches your Ollama instance
- Verify port 11434 is accessible

### "Model not found"
- Pull the model first: `ollama pull gemma3:1b`
- Check available models: `ollama list`

### CORS errors in browser console
- Verify backend is running on correct port (default 3001)
- Check `API` constant in `client/src/App.jsx`

### Streaming stops or shows errors
- Check server logs for error details
- Ensure Ollama model is fully downloaded
- Try a simpler prompt first

---

## 🎨 Customization

### Change UI Styling
Edit `client/src/App.jsx` inline styles or create new CSS files.

### Modify Message Display
Update the message rendering in the `messages.map()` section of `App.jsx`.

### Add New Features
- Persist chat history (localStorage or database)
- System prompts or chat roles
- Model selection dropdown
- Conversation export/import
- Dark mode toggle

---

## 🔒 Security Notes

- This is a local development application
- No authentication is implemented
- Ollama runs locally by default (not production-ready for remote access)
- Add authentication/authorization before deploying publicly

---

## 📄 License

ISC License

---

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

---

## 📚 Resources

- [Ollama Documentation](https://ollama.ai)
- [Ollama JavaScript Library](https://github.com/ollama/ollama-js)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)

---

## ❓ FAQ

**Q: Can I use this with a remote Ollama instance?**
A: Yes! Update `OLLAMA_URL` in your backend `.env` file to point to the remote server.

**Q: How do I change the model?**
A: Update the `model` field in the API request body or change the default in `client/src/App.jsx`.

**Q: Can I save chat history?**
A: Currently, chats are stored only in session state. Implement localStorage or a database backend to persist messages.

**Q: Is this production-ready?**
A: No, this is a demonstration/development project. Add authentication, error handling, and security measures before production use.

**Q: Can I run multiple instances?**
A: Yes, run multiple client instances against a single backend server, or run multiple backends on different ports.
