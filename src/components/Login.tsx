import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('alif126426@gmail.com');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    // If already logged in, skip to admin
    if (sessionStorage.getItem('admin_auth') === 'true') {
      navigate('/admin');
    }
  }, [navigate]);

  useEffect(() => {
    let timer: any;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const sendOTP = async () => {
    setLoading(true);
    setError('');
    try {
      const trimmedEmail = email.trim();
      const res = await fetch('/api/access/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail })
      });
      
      const contentType = res.headers.get('content-type');
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await res.json();
      } else {
        const text = await res.text();
        console.error('Non-JSON response:', text);
        throw new Error(`Server returned ${res.status}: ${text.slice(0, 50)}`);
      }

      if (res.ok) {
        setStep(2);
        setResendCountdown(60);
        if (data.otp) {
          setError(`DEV MODE: Your code is ${data.otp}`);
        } else {
          setError('Success! Check your email.');
        }
      } else {
        setError(data.error || `Error ${res.status}`);
      }
    } catch (e: any) {
      console.error('OTP Send Error:', e);
      setError(e.message.includes('Server returned') ? e.message : 'Network Error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/access/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        sessionStorage.setItem('admin_auth', 'true');
        navigate('/admin');
      } else {
        setError(data.error || 'Invalid code.');
      }
    } catch (e) { 
      console.error('Verify Error:', e);
      setError('Connection error.'); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-background text-foreground">
      <div className="w-full max-w-md bg-card p-8 rounded-3xl border border-border shadow-2xl">
        <h1 className="text-2xl font-bold mb-2">Admin Login</h1>
        <p className="text-muted-foreground mb-8">Access the portfolio dashboard.</p>

        {error && <div className="p-4 mb-4 bg-red-500/10 text-red-500 rounded-xl text-sm">{error}</div>}

        {step === 1 ? (
          <div className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full bg-secondary rounded-xl px-4 py-3 outline-none border border-transparent focus:border-primary/50"
            />
            <button
              onClick={sendOTP}
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Sending...' : 'Request OTP'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="6-digit OTP"
              className="w-full bg-secondary rounded-xl px-4 py-3 outline-none border border-transparent focus:border-primary/50"
            />
            <button
              onClick={verifyOTP}
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>
            <div className="flex flex-col gap-2">
              <button 
                onClick={sendOTP} 
                disabled={loading || resendCountdown > 0}
                className="w-full text-sm text-primary font-medium disabled:opacity-50 cursor-pointer"
              >
                {resendCountdown > 0 ? `Resend OTP in ${resendCountdown}s` : 'Resend OTP'}
              </button>
              <button onClick={() => setStep(1)} className="w-full text-sm text-muted-foreground cursor-pointer">Change Email</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
