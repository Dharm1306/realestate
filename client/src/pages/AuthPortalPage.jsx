import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogOut, Plus, Trash2, Heart, Building2, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PillButton } from '../components/PillButton';
import { apiFetch, parseJsonSafe } from '../utils/api';

const IMAGE_PRESETS = [
  { label: 'Sunlit Loft Interior', url: '/assets/arrows/2.jpg' },
  { label: 'Contemporary Dining', url: '/assets/arrows/3.jpg' },
  { label: 'Tribeca Penthouse View', url: '/assets/services/rent.jpg' },
  { label: 'Modern Brick Facade', url: '/assets/features/mortgage-services.jpg' },
  { label: 'Dusk Architectural Arch', url: '/assets/features/property-management.jpg' },
  { label: 'Greenwich Aerial Estate', url: '/assets/agents/2.jpg' },
];

export function AuthPortalPage() {
  const [searchParams] = useSearchParams();
  const { user, loading, login, register, logout, toggleSaveListing } = useAuth();
  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login');

  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'client',
  });
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [portalTab, setPortalTab] = useState('saved');
  const [myListings, setMyListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [listingForm, setListingForm] = useState({
    title: '',
    address: '',
    city: 'New York',
    state: 'NY',
    zip: '10012',
    neighborhood: 'SoHo',
    price: '',
    status: 'For Sale',
    propertyType: 'Residential',
    beds: '2',
    baths: '2',
    sqft: '1450',
    lat: '40.7248',
    lng: '-73.9983',
    image: IMAGE_PRESETS[0].url,
    video: '',
    description: '',
  });
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [listingMsg, setListingMsg] = useState({ type: '', text: '' });

  const isAgentOrAdmin = user?.role === 'agent' || user?.role === 'admin';

  const loadAgentData = useCallback(async () => {
    if (!user || !isAgentOrAdmin) return;
    try {
      const [lRes, iRes] = await Promise.all([
        apiFetch('/api/listings?limit=50'),
        apiFetch('/api/inquiries?limit=50'),
      ]);
      if (lRes.ok) {
        const lData = await parseJsonSafe(lRes);
        setMyListings(lData.results || []);
      }
      if (iRes.ok) {
        const iData = await parseJsonSafe(iRes);
        setInquiries(iData.results || []);
      }
    } catch {
      // ignore fetch errors
    }
  }, [user, isAgentOrAdmin]);

  useEffect(() => {
    if (user && isAgentOrAdmin) {
      setPortalTab('listings');
      loadAgentData();
    } else if (user) {
      setPortalTab('saved');
    }
  }, [user, isAgentOrAdmin, loadAgentData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: authForm.email, password: authForm.password });
      } else {
        await register({
          name: authForm.name,
          email: authForm.email,
          password: authForm.password,
          phone: authForm.phone,
          role: authForm.role,
        });
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    setListingMsg({ type: '', text: '' });
    try {
      const res = await apiFetch('/api/listings', {
        method: 'POST',
        body: JSON.stringify({
          ...listingForm,
          price: Number(listingForm.price),
          beds: Number(listingForm.beds),
          baths: Number(listingForm.baths),
          sqft: Number(listingForm.sqft),
          lat: Number(listingForm.lat),
          lng: Number(listingForm.lng),
          images: listingForm.image ? [listingForm.image] : ['/assets/arrows/2.jpg'],
          videos: listingForm.video ? [listingForm.video] : [],
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error(data.error || 'Could not publish listing');
      setListingMsg({ type: 'ok', text: `Published "${data.title}" to MongoDB Atlas!` });
      setListingForm((prev) => ({ ...prev, title: '', address: '', price: '', description: '' }));
      loadAgentData();
    } catch (err) {
      setListingMsg({ type: 'err', text: err.message });
    }
  };

  const handleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    setListingMsg({ type: '', text: '' });
    try {
      const res = await apiFetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-File-Name': file.name,
        },
        body: file,
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error(data.error || 'Media upload failed');
      const asset = data.asset;
      if (asset.resourceType === 'video') {
        setListingForm((prev) => ({ ...prev, video: asset.url }));
      } else {
        setListingForm((prev) => ({ ...prev, image: asset.url }));
      }
      setListingMsg({
        type: 'ok',
        text: `Uploaded ${asset.resourceType} to ${asset.provider} storage.`,
      });
    } catch (err) {
      setListingMsg({ type: 'err', text: err.message });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteListing = async (id) => {
    try {
      const res = await apiFetch(`/api/listings/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        loadAgentData();
      } else {
        const d = await parseJsonSafe(res);
        setListingMsg({ type: 'err', text: d.error || 'Delete failed' });
      }
    } catch {
      setListingMsg({ type: 'err', text: 'Network error deleting listing' });
    }
  };

  const handleUpdateInquiryStatus = async (id, status) => {
    try {
      const res = await apiFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (res.ok) loadAgentData();
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '14rem 0', textAlign: 'center', fontSize: '2rem', color: '#5d6363' }}>
        Loading your FIND Portal...
      </div>
    );
  }

  if (!user) {
    return (
      <section style={{ padding: '10rem 0 14rem', backgroundColor: '#ffffff', minHeight: '78vh' }}>
        <div className="container">
          <div className="auth-split">
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 600, color: '#5d6363', marginBottom: '2rem' }}>
                FIND Portal
              </div>
              <h1
                style={{
                  fontSize: 'clamp(4rem, 5vw, 7.2rem)',
                  fontWeight: 500,
                  lineHeight: 1.02,
                  letterSpacing: '-0.03em',
                  marginBottom: '2.4rem',
                }}
              >
                {mode === 'login' ? 'Welcome back.' : 'Create your account.'}{' '}
                <span className="em">
                  {mode === 'login'
                    ? 'Sign in to access saved homes & listings.'
                    : 'Join as a client or FIND agent.'}
                </span>
              </h1>

              <div
                style={{
                  marginTop: '4rem',
                  padding: '2.8rem',
                  backgroundColor: '#f1f1f1',
                  maxWidth: '52rem',
                }}
              >
                <div style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem' }}>
                  Quick Demo Accounts (MongoDB Atlas)
                </div>
                <p style={{ fontSize: '1.45rem', color: '#5d6363', marginBottom: '1.6rem', lineHeight: 1.5 }}>
                  Use a seeded account or register a brand new one on the right.
                </p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="pill-btn pill-btn--outline"
                    style={{ padding: '0.9rem 1.8rem', fontSize: '1.4rem' }}
                    onClick={() => {
                      setMode('login');
                      setAuthForm({
                        ...authForm,
                        email: 'elena@findrealestate.com',
                        password: 'FindDemo!2026',
                      });
                    }}
                  >
                    Fill Agent Demo
                  </button>
                  <button
                    type="button"
                    className="pill-btn pill-btn--outline"
                    style={{ padding: '0.9rem 1.8rem', fontSize: '1.4rem' }}
                    onClick={() => {
                      setMode('login');
                      setAuthForm({
                        ...authForm,
                        email: 'client@findrealestate.com',
                        password: 'FindDemo!2026',
                      });
                    }}
                  >
                    Fill Client Demo
                  </button>
                </div>
              </div>
            </div>

            <div
              style={{
                border: '1px solid rgba(21, 23, 23, 0.12)',
                padding: '4.4rem',
                backgroundColor: '#ffffff',
              }}
            >
              {/* Tabs */}
              <div
                style={{
                  display: 'flex',
                  borderBottom: '1px solid rgba(21, 23, 23, 0.12)',
                  marginBottom: '3.2rem',
                  gap: '3.2rem',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setAuthError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: mode === 'login' ? '2px solid #151717' : '2px solid transparent',
                    padding: '0 0 1.4rem',
                    fontSize: '2rem',
                    fontWeight: 500,
                    color: mode === 'login' ? '#151717' : '#b3b3b3',
                    cursor: 'pointer',
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setAuthError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: mode === 'signup' ? '2px solid #151717' : '2px solid transparent',
                    padding: '0 0 1.4rem',
                    fontSize: '2rem',
                    fontWeight: 500,
                    color: mode === 'signup' ? '#151717' : '#b3b3b3',
                    cursor: 'pointer',
                  }}
                >
                  Sign Up
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2.4rem' }}>
                {mode === 'signup' && (
                  <>
                    <div className="text-input-wrapper">
                      <input
                        type="text"
                        className="text-input-field"
                        placeholder="Full name"
                        required
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      />
                    </div>
                    <div className="text-input-wrapper">
                      <input
                        type="tel"
                        className="text-input-field"
                        placeholder="Mobile phone (optional)"
                        value={authForm.phone}
                        onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.4rem', color: '#5d6363', marginBottom: '1rem' }}>
                        Account Role
                      </div>
                      <div style={{ display: 'flex', gap: '1.2rem' }}>
                        {[
                          { value: 'client', label: 'Buyer / Renter' },
                          { value: 'agent', label: 'FIND Agent' },
                        ].map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setAuthForm({ ...authForm, role: opt.value })}
                            style={{
                              flex: 1,
                              padding: '1.1rem 1.4rem',
                              border: '1px solid rgba(21,23,23,0.2)',
                              backgroundColor: authForm.role === opt.value ? '#151717' : '#ffffff',
                              color: authForm.role === opt.value ? '#ffffff' : '#151717',
                              fontSize: '1.5rem',
                              fontWeight: 500,
                              cursor: 'pointer',
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div className="text-input-wrapper">
                  <input
                    type="email"
                    className="text-input-field"
                    placeholder="Email address"
                    required
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  />
                </div>

                <div className="text-input-wrapper">
                  <input
                    type="password"
                    className="text-input-field"
                    placeholder={mode === 'signup' ? 'Password (min 8 chars)' : 'Password'}
                    required
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  />
                </div>

                {authError && (
                  <p style={{ color: '#d92424', fontSize: '1.5rem', fontWeight: 500 }} role="alert">
                    {authError}
                  </p>
                )}

                <PillButton
                  type="submit"
                  variant="solid"
                  showArrow
                  disabled={submitting}
                  className="find-modal-actions-btn"
                >
                  {submitting
                    ? 'Please wait'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
                </PillButton>
              </form>
            </div>
          </div>
        </div>

        <style>{`
          .auth-split {
            display: grid;
            grid-template-columns: 1fr;
            gap: 5rem;
            align-items: start;
          }
          @media (min-width: 1024px) {
            .auth-split {
              grid-template-columns: 1.1fr 0.9fr;
              gap: 8rem;
            }
          }
        `}</style>
      </section>
    );
  }

  return (
    <section style={{ padding: '8rem 0 14rem', backgroundColor: '#ffffff', minHeight: '78vh' }}>
      <div className="container">
        {/* Logged-in Portal Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '2.4rem',
            paddingBottom: '3.2rem',
            borderBottom: '1px solid rgba(21,23,23,0.1)',
            marginBottom: '4rem',
          }}
        >
          <div>
            <div style={{ fontSize: '1.4rem', textTransform: 'uppercase', color: '#0496ff', fontWeight: 600, marginBottom: '0.8rem' }}>
              {user.role} Portal · MongoDB Atlas
            </div>
            <h1 style={{ fontSize: 'clamp(3.2rem, 4vw, 5.4rem)', fontWeight: 500, letterSpacing: '-0.03em' }}>
              Welcome, {user.name}
            </h1>
            <p style={{ fontSize: '1.7rem', color: '#5d6363', marginTop: '0.6rem' }}>{user.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap' }}>
            <PillButton to="/search" variant="outline" showArrow>
              Browse Properties
            </PillButton>
            <button
              type="button"
              onClick={logout}
              className="pill-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.8rem' }}
            >
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>

        {/* Portal Tabs */}
        <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap', marginBottom: '4rem' }}>
          <button
            type="button"
            onClick={() => setPortalTab('saved')}
            className={`portal-tab-btn ${portalTab === 'saved' ? 'is-active' : ''}`}
          >
            <Heart size={16} /> Saved Properties ({user.savedListings?.length || 0})
          </button>
          {isAgentOrAdmin && (
            <>
              <button
                type="button"
                onClick={() => setPortalTab('listings')}
                className={`portal-tab-btn ${portalTab === 'listings' ? 'is-active' : ''}`}
              >
                <Building2 size={16} /> Listings ({myListings.length})
              </button>
              <button
                type="button"
                onClick={() => setPortalTab('inquiries')}
                className={`portal-tab-btn ${portalTab === 'inquiries' ? 'is-active' : ''}`}
              >
                <MessageSquare size={16} /> Client Inquiries ({inquiries.length})
              </button>
            </>
          )}
        </div>

        {/* Tab 1: Saved Properties */}
        {portalTab === 'saved' && (
          <div>
            {!user.savedListings || user.savedListings.length === 0 ? (
              <div style={{ padding: '6rem 4rem', backgroundColor: '#f1f1f1', textAlign: 'center' }}>
                <p style={{ fontSize: '2.2rem', fontWeight: 500, marginBottom: '2rem' }}>
                  You haven’t saved any properties yet.
                </p>
                <PillButton to="/search" variant="solid" showArrow>
                  Explore Listings
                </PillButton>
              </div>
            ) : (
              <div className="portal-grid">
                {user.savedListings.map((item) => {
                  if (!item || typeof item === 'string') return null;
                  return (
                    <div
                      key={item._id}
                      style={{ border: '1px solid rgba(21,23,23,0.1)', backgroundColor: '#ffffff' }}
                    >
                      <img
                        src={item.images?.[0] || '/assets/arrows/2.jpg'}
                        alt={item.title}
                        style={{ width: '100%', height: '24rem', objectFit: 'cover' }}
                      />
                      <div style={{ padding: '2.4rem' }}>
                        <div style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                          ${Number(item.price).toLocaleString()}
                          {item.status === 'For Rent' ? '/mo' : ''}
                        </div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '1.45rem', color: '#5d6363', marginBottom: '2rem' }}>
                          {item.address}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Link
                            to={`/search?neighborhood=${encodeURIComponent(item.neighborhood)}`}
                            style={{ fontSize: '1.45rem', fontWeight: 600, textDecoration: 'underline' }}
                          >
                            View in Search
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleSaveListing(item._id)}
                            style={{
                              fontSize: '1.4rem',
                              color: '#d92424',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Agent Listings Manager */}
        {portalTab === 'listings' && isAgentOrAdmin && (
          <div className="portal-agent-split">
            <form
              onSubmit={handleCreateListing}
              style={{
                border: '1px solid rgba(21,23,23,0.12)',
                padding: '3.2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.6rem',
                backgroundColor: '#f9f9f9',
              }}
            >
              <h2 style={{ fontSize: '2.4rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <Plus size={20} /> Publish New Listing
              </h2>
              <input
                type="text"
                placeholder="Property title (e.g., West Village Brownstone)"
                required
                className="portal-input"
                value={listingForm.title}
                onChange={(e) => setListingForm({ ...listingForm, title: e.target.value })}
              />
              <input
                type="text"
                placeholder="Street address"
                required
                className="portal-input"
                value={listingForm.address}
                onChange={(e) => setListingForm({ ...listingForm, address: e.target.value })}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                <input
                  type="text"
                  placeholder="Neighborhood"
                  required
                  className="portal-input"
                  value={listingForm.neighborhood}
                  onChange={(e) => setListingForm({ ...listingForm, neighborhood: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Price ($)"
                  required
                  className="portal-input"
                  value={listingForm.price}
                  onChange={(e) => setListingForm({ ...listingForm, price: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                <select
                  className="portal-input"
                  value={listingForm.status}
                  onChange={(e) => setListingForm({ ...listingForm, status: e.target.value })}
                >
                  <option value="For Sale">For Sale</option>
                  <option value="For Rent">For Rent</option>
                </select>
                <select
                  className="portal-input"
                  value={listingForm.propertyType}
                  onChange={(e) => setListingForm({ ...listingForm, propertyType: e.target.value })}
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <input
                  type="number"
                  placeholder="Beds"
                  className="portal-input"
                  value={listingForm.beds}
                  onChange={(e) => setListingForm({ ...listingForm, beds: e.target.value })}
                />
                <input
                  type="number"
                  step="0.5"
                  placeholder="Baths"
                  className="portal-input"
                  value={listingForm.baths}
                  onChange={(e) => setListingForm({ ...listingForm, baths: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Sqft"
                  className="portal-input"
                  value={listingForm.sqft}
                  onChange={(e) => setListingForm({ ...listingForm, sqft: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Latitude"
                  required
                  className="portal-input"
                  value={listingForm.lat}
                  onChange={(e) => setListingForm({ ...listingForm, lat: e.target.value })}
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Longitude"
                  required
                  className="portal-input"
                  value={listingForm.lng}
                  onChange={(e) => setListingForm({ ...listingForm, lng: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '1.35rem', color: '#5d6363', marginBottom: '0.6rem' }}>
                  Property Photo
                </label>
                <select
                  className="portal-input"
                  value={listingForm.image}
                  onChange={(e) => setListingForm({ ...listingForm, image: e.target.value })}
                >
                  {IMAGE_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                  {listingForm.image && !IMAGE_PRESETS.some((p) => p.url === listingForm.image) && (
                    <option value={listingForm.image}>Uploaded Photo ({listingForm.image})</option>
                  )}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '1.35rem', color: '#5d6363', marginBottom: '0.6rem' }}>
                  Or Upload Photo / Video to Cloud Storage
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                  onChange={handleMediaUpload}
                  disabled={uploadingMedia}
                  className="portal-input"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Property description"
                className="portal-input"
                value={listingForm.description}
                onChange={(e) => setListingForm({ ...listingForm, description: e.target.value })}
              />

              {listingMsg.text && (
                <p style={{ fontSize: '1.45rem', color: listingMsg.type === 'err' ? '#d92424' : '#0496ff' }}>
                  {listingMsg.text}
                </p>
              )}

              <PillButton type="submit" variant="solid" showArrow className="find-modal-actions-btn">
                Publish Listing
              </PillButton>
            </form>

            <div>
              <h2 style={{ fontSize: '2.4rem', fontWeight: 600, marginBottom: '2rem' }}>
                Active Database Listings ({myListings.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
                {myListings.map((item) => (
                  <div
                    key={item._id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '12rem 1fr auto',
                      gap: '2rem',
                      alignItems: 'center',
                      border: '1px solid rgba(21,23,23,0.1)',
                      padding: '1.6rem',
                    }}
                  >
                    <img
                      src={item.images?.[0] || '/assets/arrows/2.jpg'}
                      alt={item.title}
                      style={{ width: '12rem', height: '8.4rem', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: '1.8rem', fontWeight: 600 }}>{item.title}</div>
                      <div style={{ fontSize: '1.4rem', color: '#5d6363' }}>
                        {item.address} · {item.neighborhood}
                      </div>
                      <div style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.4rem' }}>
                        ${Number(item.price).toLocaleString()}
                        {item.status === 'For Rent' ? '/mo' : ''}
                      </div>
                    </div>
                    {(user.role === 'admin' || item.agentEmail === user.email || item.createdBy === user._id) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteListing(item._id)}
                        title="Delete Listing"
                        style={{
                          padding: '0.9rem',
                          border: '1px solid rgba(217, 36, 36, 0.3)',
                          color: '#d92424',
                          background: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Client Inquiries */}
        {portalTab === 'inquiries' && isAgentOrAdmin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
            {inquiries.length === 0 ? (
              <p style={{ fontSize: '1.8rem', color: '#5d6363' }}>No client inquiries yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq._id}
                  style={{
                    border: '1px solid rgba(21,23,23,0.1)',
                    padding: '2.4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '2rem',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 600 }}>
                      {inq.name} <span style={{ fontWeight: 400, color: '#5d6363' }}>({inq.email})</span>
                    </div>
                    {inq.phone && <div style={{ fontSize: '1.45rem', color: '#5d6363' }}>{inq.phone}</div>}
                    {inq.message && <p style={{ fontSize: '1.5rem', marginTop: '0.8rem' }}>{inq.message}</p>}
                  </div>
                  <select
                    value={inq.status || 'new'}
                    onChange={(e) => handleUpdateInquiryStatus(inq._id, e.target.value)}
                    className="portal-input"
                    style={{ width: 'auto', minWidth: '16rem' }}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <style>{`
        .portal-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.8rem;
          padding: 1.2rem 2.2rem;
          border: 1px solid rgba(21,23,23,0.15);
          background: #ffffff;
          color: #151717;
          font-size: 1.5rem;
          font-weight: 500;
          cursor: pointer;
        }
        .portal-tab-btn.is-active {
          background: #151717;
          color: #ffffff;
          border-color: #151717;
        }
        .portal-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.8rem;
        }
        .portal-agent-split {
          display: grid;
          grid-template-columns: 1fr;
          gap: 4rem;
          align-items: start;
        }
        .portal-input {
          width: 100%;
          padding: 1.1rem 1.3rem;
          border: 1px solid rgba(21,23,23,0.18);
          font-size: 1.5rem;
          font-family: inherit;
          background: #ffffff;
          outline: none;
        }
        @media (min-width: 768px) {
          .portal-grid {
            grid-template-columns: repeat(3, 1fr);
          }
          .portal-agent-split {
            grid-template-columns: 44rem 1fr;
          }
        }
      `}</style>
    </section>
  );
}
