import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';

export default function BlogPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/posts')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setPosts(data);
        if (slug) {
          const match = data.find((p) => p.postSlug === slug || p.slug === slug);
          if (match) setActivePost(match);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const categories = useMemo(() => {
    const set = new Set(['All']);
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.75rem' }}>JOURNAL & INSIGHTS</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.1rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          The FIND <span className="em">Journal</span>
        </h1>
        <p className="t-18" style={{ color: '#4b5563', maxWidth: '38rem', marginBottom: '2rem' }}>
          Market intelligence, neighborhood dispatches, and practical buying and renting guides from our advisors.
        </p>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.5rem 1.05rem',
                borderRadius: '999px',
                border: '1px solid #151717',
                backgroundColor: selectedCategory === cat ? '#151717' : '#ffffff',
                color: selectedCategory === cat ? '#ffffff' : '#151717',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="container">
        {loading ? (
          <p className="t-16" style={{ color: '#6b7280' }}>Loading articles...</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.5rem' }}>
            {filteredPosts.map((post, idx) => (
              <article
                key={`${post._id || post.postSlug || post.slug || post.title}-${idx}`}
                onClick={() => {
                  setActivePost(post);
                  const targetSlug = post.postSlug || (post.slug && post.slug !== '/about' ? post.slug : '');
                  if (targetSlug) navigate(`/blog/${targetSlug.replace(/^\/+/, '')}`);
                }}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '1rem',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ height: '220px', backgroundColor: '#f1f1f1' }}>
                  <img
                    src={post.image || '/assets/blog/post-1.png'}
                    alt={post.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ padding: '1.35rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                      <span>{post.category || 'Market Brief'}</span>
                      <span>{post.date || '2025'}</span>
                    </div>
                    <h2 className="t-20" style={{ fontWeight: 500, lineHeight: 1.35, marginBottom: '0.6rem' }}>
                      {post.title}
                    </h2>
                    <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.55 }}>
                      {post.excerpt || post.summary || 'Read the full market dispatch from FIND Real Estate advisors.'}
                    </p>
                  </div>
                  <div className="t-14" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 500 }}>
                    Read article <ArrowUpRight size={15} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activePost && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 1200,
          }}
        >
          <div style={{ backgroundColor: '#ffffff', borderRadius: '1.25rem', maxWidth: '680px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: '2rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => {
                setActivePost(null);
                if (slug) navigate('/blog');
              }}
              aria-label="Close article"
              style={{ position: 'absolute', top: '1.1rem', right: '1.1rem', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.5rem' }}>
              {activePost.category || 'Journal'} · {activePost.date || '2025'}
            </p>
            <h2 className="h2" style={{ fontSize: '1.85rem', marginBottom: '1rem' }}>{activePost.title}</h2>
            <img
              src={activePost.image || '/assets/blog/post-1.png'}
              alt={activePost.title}
              style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: '0.85rem', marginBottom: '1.25rem' }}
            />
            <p className="t-16" style={{ color: '#374151', lineHeight: 1.7 }}>
              {activePost.content || activePost.excerpt || 'Full editorial report prepared by FIND Real Estate research advisors.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
