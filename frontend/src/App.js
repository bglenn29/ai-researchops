import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000';

function App() {
  const [tab, setTab] = useState('documents');
  const [stats, setStats] = useState({ documents_ingested: 0, queries_made: 0 });

  useEffect(() => {
    axios.get(`${API}/stats`).then(res => setStats(res.data)).catch(() => {});
  }, [tab]);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: 800, margin: '0 auto', padding: 20 }}>
      <h1 style={{ color: '#2c3e50' }}>AI ResearchOps</h1>
      <div style={{ display: 'flex', gap: 20, marginBottom: 20, background: '#f8f9fa', padding: 15, borderRadius: 5 }}>
        <div><strong>Documents Ingested:</strong> {stats.documents_ingested}</div>
        <div><strong>Queries Made:</strong> {stats.queries_made}</div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {['documents', 'ask-ai', 'security'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 20px', background: tab === t ? '#2c3e50' : '#ecf0f1', color: tab === t ? 'white' : 'black', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 16 }}>
            {t === 'documents' ? 'Documents' : t === 'ask-ai' ? 'Ask AI' : 'Security'}
          </button>
        ))}
      </div>
      {tab === 'documents' && <DocumentsTab />}
      {tab === 'ask-ai' && <AskAITab />}
      {tab === 'security' && <SecurityTab />}
    </div>
  );
}

function DocumentsTab() {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const uploadPDF = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post(`${API}/upload`, formData);
      setMessage(res.data.message);
    } catch (e) {
      setMessage('Upload failed. Is the backend running?');
    }
    setLoading(false);
  };

  const uploadURL = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/ingest-url`, { url });
      setMessage(res.data.message);
    } catch (e) {
      setMessage('URL ingestion failed. Check the URL and try again.');
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>Upload Documents</h2>
      <h3>Upload a PDF</h3>
      <input type="file" accept=".pdf" onChange={e => setFile(e.target.files[0])} />
      <br /><br />
      <button onClick={uploadPDF} disabled={loading || !file} style={{ padding: '10px 20px', background: '#27ae60', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
        {loading ? 'Uploading...' : 'Upload PDF'}
      </button>
      <h3 style={{ marginTop: 30 }}>Ingest a Web Page</h3>
      <input type="text" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://en.wikipedia.org/wiki/Transformer_(deep_learning_architecture)" style={{ width: '100%', padding: 10, fontSize: 14, borderRadius: 5, border: '1px solid #ccc' }} />
      <br /><br />
      <button onClick={uploadURL} disabled={loading || !url} style={{ padding: '10px 20px', background: '#8e44ad', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
        {loading ? 'Ingesting...' : 'Ingest URL'}
      </button>
      {message && <p style={{ color: 'green', marginTop: 10 }}>{message}</p>}
    </div>
  );
}

function AskAITab() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!question) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/query`, { question });
      setAnswer(res.data.answer);
      setSources(res.data.sources);
    } catch (e) {
      setAnswer('Error connecting to backend.');
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>Ask AI</h2>
      <p>Ask a question about your uploaded documents.</p>
      <textarea value={question} onChange={e => setQuestion(e.target.value)} placeholder="e.g. What is multi-head attention?" style={{ width: '100%', height: 80, padding: 10, fontSize: 16, borderRadius: 5, border: '1px solid #ccc' }} />
      <br /><br />
      <button onClick={ask} disabled={loading || !question} style={{ padding: '10px 20px', background: '#2980b9', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
        {loading ? 'Thinking...' : 'Ask Claude'}
      </button>
      {answer && (
        <div style={{ marginTop: 20 }}>
          <h3>Answer:</h3>
          <p style={{ background: '#f8f9fa', padding: 15, borderRadius: 5, whiteSpace: 'pre-wrap' }}>{answer}</p>
          {sources.length > 0 && (
            <div>
              <h3>Sources:</h3>
              {sources.map((s, i) => (
                <p key={i} style={{ background: '#eaf4fb', padding: 10, borderRadius: 5, fontSize: 14 }}>{s}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SecurityTab() {
  const [request, setRequest] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const scan = async () => {
    if (!request) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/mcp/scan`, { request });
      setResult(res.data);
    } catch (e) {
      setResult({ explanation: 'Error connecting to backend.' });
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>Security Scanner</h2>
      <p>Use Claude MCP security agent to analyze a target.</p>
      <textarea value={request} onChange={e => setRequest(e.target.value)} placeholder="e.g. Scan example.com for open ports" style={{ width: '100%', height: 80, padding: 10, fontSize: 16, borderRadius: 5, border: '1px solid #ccc' }} />
      <br /><br />
      <button onClick={scan} disabled={loading || !request} style={{ padding: '10px 20px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
        {loading ? 'Scanning...' : 'Run Security Analysis'}
      </button>
      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>Result:</h3>
          {result.action && <p style={{ background: '#fdf2f2', padding: 15, borderRadius: 5 }}>{result.action}</p>}
          {result.explanation && <p style={{ background: '#f8f9fa', padding: 15, borderRadius: 5 }}>{result.explanation}</p>}
        </div>
      )}
    </div>
  );
}

export default App;
