import { useState, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/predict';

function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = useCallback((selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setPrediction(null);
    setConfidence(null);
    setError('');
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }, []);

  const handleDrop = (event) => {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files[0];
    handleFile(droppedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a leaf image first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setError('');
    setPrediction(null);
    setConfidence(null);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Server error: ' + response.status);
      }

      const data = await response.json();
      setPrediction(data['class']);
      setConfidence(data['confidence'].toFixed(3));
    } catch (err) {
      setError('Could not get prediction. Is the backend running on port 8000?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h1>Potato Disease Detection</h1>
        <p>Upload or drop an image of a potato leaf, then click Predict.</p>

        <div
          className="drop-zone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          onClick={() => document.getElementById('fileInput').click()}
        >
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" className="preview-image" />
          ) : (
            <div className="drop-text">
              Drop a leaf image here or click to choose a file
            </div>
          )}
          <input
            id="fileInput"
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => handleFile(event.target.files[0])}
          />
        </div>

        <button className="predict-button" onClick={handleUpload} disabled={loading}>
          {loading ? 'Predicting...' : 'Predict'}
        </button>

        {prediction && (
          <div className="result-box">
            <h2>Prediction</h2>
            <p><strong>Class:</strong> {prediction}</p>
            <p><strong>Confidence:</strong> {confidence}</p>
          </div>
        )}

        {error && <div className="error-box">{error}</div>}
      </div>
    </div>
  );
}

export default App;
