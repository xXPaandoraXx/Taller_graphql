import React, { useState } from 'react';

function App() {
  const [formData, setFormData] = useState({ username: '', email: '' });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await fetch('http://localhost:4000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`¡Usuario registrado con éxito! Token: ${data.token}`);
      } else {
        setMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('Error al conectar con la API.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh', backgroundColor: '#121212', color: 'white', fontFamily: 'sans-serif', padding: '40px 20px' }}>
      <div style={{ padding: '30px', width: '100%', maxWidth: '400px', backgroundColor: '#1e1e1e', border: '1px solid #333', borderRadius: '8px', marginTop: '20px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Registro Taller (Parte 1)</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="text" name="username" placeholder="Usuario" onChange={handleChange} required style={{ padding: '10px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '4px' }} />
          <input type="email" name="email" placeholder="Correo" onChange={handleChange} required style={{ padding: '10px', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '4px' }} />
          <button type="submit" style={{ padding: '12px', background: '#007BFF', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>Enviar y Generar Token</button>
        </form>
        {message && <p style={{ marginTop: '15px', color: message.startsWith('Error') ? '#ff6b6b' : '#4caf50', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}
      </div>
    </div>
  );
}

export default App;