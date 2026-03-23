import { useEffect, useState } from "react";
import API_BASE from "./config";
import "./App.css";

function App() {
  const [pending, setPending] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchPending = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/videos/pending`);
      const data = await res.json();
      setPending(data.items || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const openVideo = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/videos/${id}`);
      const data = await res.json();
      setSelected(data);
    } catch (e) {
      console.error(e);
    }
  };

  const closeModal = () => {
    setSelected(null);
  };

  const approve = async (id) => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/api/videos/${id}/approve`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Upload failed");
      }
      const data = await res.json();
      setMessage(`Uploaded to YouTube: ${data.youtube_video_id}`);
      await fetchPending();
      setSelected(null);
    } catch (e) {
      console.error(e);
      setMessage(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const reject = async (id) => {
    if (!window.confirm("Reject this video? It will not be uploaded.")) return;
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`${API_BASE}/api/videos/${id}/reject`, {
        method: "POST",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Reject failed");
      }
      setMessage("Video rejected.");
      await fetchPending();
      setSelected(null);
    } catch (e) {
      console.error(e);
      setMessage(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="header">
        <h1>AutoTube Review Dashboard</h1>
        <p>Pending videos: {pending.length}</p>
        {message && <div className="message">{message}</div>}
      </header>

      <main>
        {pending.length === 0 && <p>No pending videos.</p>}
        <div className="grid">
          {pending.map((v) => (
            <div className="card" key={v.id}>
              <img
                src={`${API_BASE}/media/thumbs/${v.id}`}
                alt={v.topic || v.title || v.id}
                className="thumb"
                onClick={() => openVideo(v.id)}
              />
              <div className="card-body">
                <h2>{v.title || v.topic || v.id}</h2>
                <p>
                  Created:{" "}
                  {v.created_at
                    ? new Date(v.created_at).toLocaleString()
                    : "unknown"}
                </p>
                <div className="actions">
                  <button onClick={() => openVideo(v.id)}>Watch</button>
                  <button onClick={() => approve(v.id)} disabled={loading}>
                    Approve & Upload
                  </button>
                  <button
                    onClick={() => reject(v.id)}
                    className="danger"
                    disabled={loading}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {selected && (
        <div className="modal">
          <div className="modal-inner">
            <button className="close" onClick={closeModal}>
              ×
            </button>
            <h2>{selected.title || selected.topic || selected.id}</h2>
            <video
              controls
              src={`${API_BASE}/media/videos/${selected.id}`}
              style={{ width: "100%", maxHeight: "70vh" }}
            />
            <div className="modal-actions">
              <button
                onClick={() => approve(selected.id)}
                disabled={loading}
              >
                Approve & Upload
              </button>
              <button
                onClick={() => reject(selected.id)}
                className="danger"
                disabled={loading}
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
