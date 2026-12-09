import React, { useState, useEffect } from 'react';
import { PillButton } from './PillButton';
import { AiSparkleIcon, CloseModalIcon } from './Icons';

export function FindPropertiesModal({ open, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setErrors({});
    setServerError('');
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    let firstError = '';

    if (!form.name.trim()) {
      nextErrors.name = true;
      firstError = firstError || 'Your name is required';
    }
    if (!form.phone.trim()) {
      nextErrors.phone = true;
      firstError = firstError || 'Mobile phone is required';
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      nextErrors.email = true;
      firstError = firstError || 'Valid email is required';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setServerError(firstError);
      return;
    }

    setErrors({});
    setServerError('');
    setLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          type: 'contact',
          message: 'AI Property Matcher Lead',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '' });
    } catch (err) {
      setServerError(err.message || 'Unable to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="find-modal-overlay" onClick={handleClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Find properties with AI"
        className="find-modal-content"
      >
        <div className="find-modal-close">
          <button
            type="button"
            className="find-modal-close-btn"
            aria-label="Close modal"
            onClick={handleClose}
          >
            <CloseModalIcon />
          </button>
        </div>

        {submitted ? (
          <div>
            <div className="find-modal-title">
              <h3>
                You’re on the list with{' '}
                <span className="ai-word">
                  <AiSparkleIcon />
                  <span className="ai-word-text">AI</span>
                </span>
              </h3>
            </div>
            <p className="find-modal-description">
              Thank you! A certified FIND agent will reach out shortly with a curated page of
              places tailored to what’s next for you.
            </p>
            <div style={{ marginTop: '3.2rem' }}>
              <PillButton
                variant="solid"
                showArrow
                onClick={handleClose}
                className="find-modal-actions-btn"
              >
                Back to FIND
              </PillButton>
            </div>
          </div>
        ) : (
          <div>
            <div className="find-modal-title">
              <h3>
                Find properties with{' '}
                <span className="ai-word">
                  <AiSparkleIcon />
                  <span className="ai-word-text">AI</span>
                </span>
              </h3>
            </div>
            <div className="find-modal-description">
              Chat with our{' '}
              <span className="ai-word">
                <span className="ai-word-text">AI</span>
              </span>{' '}
              for a minute and get your own page of places, with new ones every day.
            </div>
            <form className="find-modal-form" noValidate autoComplete="off" onSubmit={handleSubmit}>
              <div>
                <div
                  className={`text-input-wrapper ${
                    errors.name ? 'text-input-wrapper--error' : ''
                  }`}
                >
                  <input
                    className="text-input-field"
                    placeholder="Your name"
                    autoComplete="on"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (errors.name) setErrors({ ...errors, name: false });
                    }}
                  />
                </div>
              </div>

              <div>
                <div
                  className={`text-input-wrapper ${
                    errors.phone ? 'text-input-wrapper--error' : ''
                  }`}
                >
                  <input
                    className="text-input-field"
                    placeholder="Mobile phone"
                    autoComplete="tel"
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={(e) => {
                      setForm({ ...form, phone: e.target.value });
                      if (errors.phone) setErrors({ ...errors, phone: false });
                    }}
                  />
                </div>
              </div>

              <div>
                <div
                  className={`text-input-wrapper ${
                    errors.email ? 'text-input-wrapper--error' : ''
                  }`}
                >
                  <input
                    className="text-input-field"
                    placeholder="Email"
                    autoComplete="on"
                    type="text"
                    name="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      if (errors.email) setErrors({ ...errors, email: false });
                    }}
                  />
                </div>
              </div>

              {serverError && (
                <p className="find-modal-error" role="alert">
                  {serverError}
                </p>
              )}

              <div>
                <PillButton
                  type="submit"
                  id="btn_find_properties"
                  disabled={loading}
                  showArrow
                  className="find-modal-actions-btn"
                >
                  {loading ? 'Submitting' : 'Next'}
                </PillButton>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
