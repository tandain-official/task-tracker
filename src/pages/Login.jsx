import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Building, EyeOff } from 'lucide-react';
import { supabase } from '../supabaseClient';
import '../App.css';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) throw error;
      
      // If login success, redirect
      navigate('/admin');
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      width: '100%', height: '100vh', display: 'flex', 
      alignItems: 'center', justifyContent: 'center', 
      background: 'var(--bg-dark)'
    }}>
      <div className="glass-panel" style={{
        width: '400px', padding: '48px 40px', display: 'flex', flexDirection: 'column', gap: '28px',
        background: 'white'
      }}>
        
        <div style={{textAlign: 'center', marginBottom: '8px'}}>
          <div style={{fontSize: '32px', fontWeight: '800', color: 'var(--accent-dark)'}}>
            SYNERGY
          </div>
          <p style={{color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px'}}>Enterprise Issue Tracking</p>
        </div>

        <div style={{textAlign: 'center'}}>
          <h2 style={{fontSize: '24px', marginBottom: '8px'}}>Welcome Back</h2>
          <p style={{color: 'var(--text-secondary)', fontSize: '14px'}}>Sign in to manage your projects.</p>
        </div>

        <form onSubmit={handleLogin} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
          
          <div className="input-group">
            <Mail size={18} color="var(--text-secondary)" />
            <input 
              type="email" 
              placeholder="Work Email (type admin@ for admin view)" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <Lock size={18} color="var(--text-secondary)" />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
            <EyeOff size={18} color="var(--text-secondary)" style={{marginLeft: 'auto', cursor: 'pointer'}} />
          </div>

          {errorMsg && (
            <div style={{color: '#ef4444', fontSize: '13px', textAlign: 'center', background: '#fef2f2', padding: '8px', borderRadius: '8px', border: '1px solid #fca5a5'}}>
              {errorMsg}
            </div>
          )}

          <div className="flex-between" style={{fontSize: '13px', marginTop: '-4px'}}>
            <label className="flex-center" style={{gap: '8px', cursor: 'pointer', color: 'var(--text-secondary)'}}>
              <input type="checkbox" /> Remember me
            </label>
            <span style={{color: 'var(--accent-blue)', cursor: 'pointer'}}>Forgot Password?</span>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{
            padding: '14px', borderRadius: '12px',
            fontSize: '16px', marginTop: '8px', width: '100%', justifyContent: 'center',
            opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer'
          }}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={{display: 'flex', alignItems: 'center', gap: '16px', margin: '4px 0'}}>
          <div style={{flex: 1, height: '1px', background: 'var(--border-color)'}}></div>
          <span style={{color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '500'}}>Or sign in with</span>
          <div style={{flex: 1, height: '1px', background: 'var(--border-color)'}}></div>
        </div>

        <div style={{display: 'flex', gap: '16px'}}>
          <button style={{
            flex: 1, padding: '12px', background: 'white', 
            border: '1px solid var(--border-color)', borderRadius: '12px',
            color: 'var(--text-primary)', fontSize: '14px', fontWeight: '600',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
          }}>SSO</button>
          <button style={{
            flex: 1, padding: '12px', background: 'white', 
            border: '1px solid var(--border-color)', borderRadius: '12px',
            color: 'var(--text-primary)', fontSize: '14px', fontWeight: '600',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
          }}>Google</button>
        </div>

      </div>
    </div>
  );
}
