'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error('Failed');
      setStatus('sent');
      setMessage('');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link href="/" className="text-brand-primary">
        ← Home
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Contact us</h1>
      <p className="mt-2 text-sm text-text-muted">We typically reply within 1 business day.</p>
      <form onSubmit={(e) => void submit(e)} className="mt-8 space-y-4">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl border px-4 py-2.5"
        />
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border px-4 py-2.5"
        />
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help?"
          className="w-full rounded-xl border px-4 py-2.5"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full rounded-full bg-brand-primary py-3 font-semibold text-white disabled:opacity-60"
        >
          {status === 'loading' ? 'Sending…' : 'Send message'}
        </button>
        {status === 'sent' && <p className="text-sm text-green-600">Message sent. Dhanyabad!</p>}
        {status === 'error' && (
          <p className="text-sm text-red-600">Could not send. Email support@jhilko.com.np directly.</p>
        )}
      </form>
    </div>
  );
}
