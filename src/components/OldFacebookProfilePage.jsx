import React, { useEffect, useState, useRef } from "react";

// OldFacebook_ProfilePage.jsx
// Single-file React component that mimics an old Facebook profile page for portfolio use.
// Requirements implemented:
// - Profile header with avatar, cover photo, name and basic info
// - "What's on your mind?" status composer with optional image upload (base64)
// - Posts feed with images, text, likes, comments
// - Add / edit / delete posts, add / delete comments
// - Persistent storage via localStorage
// - Minimal, modern UI using Tailwind utility classes (assumes Tailwind is configured)
// - Export default React component (drop into a React app / Next.js page)

export default function OldFacebookProfilePage() {
  // Profile data (static for portfolio, but editable here)
  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem("of_profile");
    return (
      stored && JSON.parse(stored)) || {
        name: "Maksud (Old Facebook)",
        headline: "Software dev • Portfolio mockup",
        avatar: null, 
        cover: null,
        location: "Kokand, Uzbekistan",
        bio: "Retro social profile made for a portfolio — old Facebook vibes."
      };
  });

  // Posts state
  const [posts, setPosts] = useState(() => {
    const stored = localStorage.getItem("of_posts");
    return stored ? JSON.parse(stored) : samplePosts();
  });

  // Composer state
  const [statusText, setStatusText] = useState("");
  const [statusImage, setStatusImage] = useState(null);
  const fileInputRef = useRef(null);

  // UI helpers
  const [editingPostId, setEditingPostId] = useState(null);
  const [editText, setEditText] = useState("");

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("of_posts", JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem("of_profile", JSON.stringify(profile));
  }, [profile]);

  // Composer functions
  function handleImageFile(file, setter) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setter(e.target.result);
    reader.readAsDataURL(file);
  }

  function handleStatusImageChange(e) {
    const file = e.target.files?.[0];
    handleImageFile(file, setStatusImage);
  }

  function publishStatus() {
    if (!statusText.trim() && !statusImage) return;
    const newPost = {
      id: `p_${Date.now()}`,
      author: { name: profile.name, avatar: profile.avatar },
      text: statusText.trim(),
      image: statusImage,
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      comments: []
    };
    setPosts((s) => [newPost, ...s]);
    setStatusText("");
    setStatusImage(null);
    if (fileInputRef.current) fileInputRef.current.value = null;
  }

  function toggleLike(postId) {
    setPosts((arr) =>
      arr.map((p) =>
        p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
      )
    );
  }

  function addComment(postId, text) {
    if (!text.trim()) return;
    setPosts((arr) =>
      arr.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `c_${Date.now()}`, author: profile.name, text: text.trim(), createdAt: new Date().toISOString() }
              ]
            }
          : p
      )
    );
  }

function deletePost(postId) {
  // eslint-disable-next-line no-restricted-globals
  if (!confirm("Delete this post?")) return;
  setPosts((arr) => arr.filter((p) => p.id !== postId));
}


  function startEdit(post) {
    setEditingPostId(post.id);
    setEditText(post.text || "");
  }

  function saveEdit(postId) {
    setPosts((arr) => arr.map((p) => (p.id === postId ? { ...p, text: editText } : p)));
    setEditingPostId(null);
    setEditText("");
  }

  function deleteComment(postId, commentId) {
    setPosts((arr) =>
      arr.map((p) => (p.id === postId ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) } : p))
    );
  }

  // Profile editing (small inline editor)
  const [profileEditing, setProfileEditing] = useState(false);
  const [tmpProfile, setTmpProfile] = useState(profile);

  useEffect(() => setTmpProfile(profile), [profile]);

  function saveProfile() {
    setProfile(tmpProfile);
    setProfileEditing(false);
  }

  // Tiny helper for display time
  function timeAgo(iso) {
    const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Cover + Avatar + Profile header */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-md">
          <div className="relative h-40 bg-gray-200">
            {profile.cover ? (
              <img src={profile.cover} alt="cover" className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">Cover photo</div>
            )}
            <div className="absolute top-3 right-3">
              <button
                className="px-3 py-1 bg-white rounded-full shadow text-sm"
                onClick={() => {
                  const file = document.createElement("input");
                  file.type = "file";
                  file.accept = "image/*";
                  file.onchange = (e) => handleImageFile(e.target.files[0], (data) => setProfile((p) => ({ ...p, cover: data })));
                  file.click();
                }}
              >
                Change cover
              </button>
            </div>
          </div>

          <div className="px-6 pb-6 pt-4 md:flex md:items-end md:gap-6">
            <div className="-mt-12 md:mt-0">
              <div className="w-28 h-28 rounded-full bg-gray-300 overflow-hidden border-4 border-white shadow-lg">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600">Avatar</div>
                )}
              </div>
              <div className="mt-2">
                <button
                  className="text-xs mt-2 px-2 py-1 bg-white rounded shadow"
                  onClick={() => {
                    const file = document.createElement("input");
                    file.type = "file";
                    file.accept = "image/*";
                    file.onchange = (e) => handleImageFile(e.target.files[0], (data) => setProfile((p) => ({ ...p, avatar: data })));
                    file.click();
                  }}
                >
                  Change avatar
                </button>
              </div>
            </div>

            <div className="flex-1 mt-2 md:mt-0">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold">{profile.name}</h2>
                  <div className="text-sm text-gray-600">{profile.headline}</div>
                </div>
                <div className="space-x-2">
                  <button className="px-4 py-2 rounded bg-blue-600 text-white">Add friend</button>
                  <button className="px-4 py-2 rounded bg-gray-200" onClick={() => setProfileEditing((s) => !s)}>
                    Edit profile
                  </button>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-700 flex gap-4 flex-wrap">
                <div>{profile.location}</div>
                <div>•</div>
                <div>{profile.bio}</div>
              </div>

              {profileEditing && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <div className="flex flex-col gap-2">
                    <input className="p-2 border rounded" value={tmpProfile.name} onChange={(e) => setTmpProfile({ ...tmpProfile, name: e.target.value })} />
                    <input className="p-2 border rounded" value={tmpProfile.headline} onChange={(e) => setTmpProfile({ ...tmpProfile, headline: e.target.value })} />
                    <input className="p-2 border rounded" value={tmpProfile.location} onChange={(e) => setTmpProfile({ ...tmpProfile, location: e.target.value })} />
                    <textarea className="p-2 border rounded" value={tmpProfile.bio} onChange={(e) => setTmpProfile({ ...tmpProfile, bio: e.target.value })} />
                    <div className="flex gap-2">
                      <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={saveProfile}>
                        Save
                      </button>
                      <button className="px-3 py-1 bg-gray-200 rounded" onClick={() => setProfileEditing(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main layout: left profile card + feed */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left column: mini profile / info */}
          <aside className="md:col-span-1">
            <div className="bg-white p-4 rounded-2xl shadow">
              <h3 className="font-semibold">About</h3>
              <p className="text-sm text-gray-600 mt-2">{profile.bio}</p>

              <div className="mt-4 space-y-2 text-sm text-gray-700">
                <div>Location: {profile.location}</div>
                <div>Work: {profile.headline}</div>
              </div>
            </div>

            <div className="mt-4 bg-white p-4 rounded-2xl shadow">
              <h3 className="font-semibold">Photos</h3>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {/* show some post images */}
                {posts
                  .filter((p) => p.image)
                  .slice(0, 6)
                  .map((p) => (
                    <img key={p.id} src={p.image} className="w-full h-20 object-cover rounded" alt="post" />
                  ))}
              </div>
            </div>
          </aside>

          {/* Feed */}
          <main className="md:col-span-2">
            {/* Composer */}
            <div className="bg-white p-4 rounded-2xl shadow mb-6">
              <div className="flex gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                  {profile.avatar ? <img src={profile.avatar} alt="me" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-600">ME</div>}
                </div>
                <div className="flex-1">
                  <textarea
                    rows={3}
                    placeholder="What's on your mind?"
                    className="w-full p-3 border rounded resize-none"
                    value={statusText}
                    onChange={(e) => setStatusText(e.target.value)}
                  />

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleStatusImageChange} />
                        <span className="px-3 py-1 rounded bg-gray-100 text-sm">Add photo</span>
                      </label>

                      {statusImage && (
                        <div className="flex items-center gap-2">
                          <img src={statusImage} className="w-20 h-12 object-cover rounded" alt="preview" />
                          <button className="text-sm px-2 py-1 bg-gray-200 rounded" onClick={() => { setStatusImage(null); if (fileInputRef.current) fileInputRef.current.value = null; }}>
                            Remove
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={publishStatus}>
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Posts list */}
            <div className="space-y-4">
              {posts.length === 0 && <div className="text-center text-gray-600">No posts yet — be the first!</div>}

              {posts.map((post) => (
                <article key={post.id} className="bg-white p-4 rounded-2xl shadow">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                      {post.author.avatar ? <img src={post.author.avatar} alt="a" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-600">U</div>}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{post.author.name}</div>
                          <div className="text-xs text-gray-500">{timeAgo(post.createdAt)}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="text-sm px-2 py-1 bg-gray-100 rounded" onClick={() => toggleLike(post.id)}>
                            {post.liked ? "Unlike" : "Like"} ({post.likes})
                          </button>
                          <button className="text-sm px-2 py-1 bg-gray-100 rounded" onClick={() => startEdit(post)}>
                            Edit
                          </button>
                          <button className="text-sm px-2 py-1 bg-red-100 rounded" onClick={() => deletePost(post.id)}>
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="mt-3">
                        {editingPostId === post.id ? (
                          <div className="space-y-2">
                            <textarea rows={3} className="w-full border p-2 rounded" value={editText} onChange={(e) => setEditText(e.target.value)} />
                            <div className="flex gap-2">
                              <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => saveEdit(post.id)}>
                                Save
                              </button>
                              <button className="px-3 py-1 bg-gray-200 rounded" onClick={() => setEditingPostId(null)}>
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{post.text}</p>
                        )}
                      </div>

                      {post.image && <img src={post.image} className="mt-3 w-full max-h-96 object-cover rounded" alt="post" />}

                      <div className="mt-3 border-t pt-3">
                        <CommentsSection post={post} onAdd={(t) => addComment(post.id, t)} onDelete={(cid) => deleteComment(post.id, cid)} />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

// Small comments subcomponent inside same file to keep single-file requirement
function CommentsSection({ post, onAdd, onDelete }) {
  const [commentText, setCommentText] = useState("");

  function submit() {
    onAdd(commentText);
    setCommentText("");
  }

  return (
    <div>
      <div className="space-y-2">
        {post.comments.map((c) => (
          <div key={c.id} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs">{c.author?.[0] || "U"}</div>
            <div className="flex-1 bg-gray-50 p-2 rounded">
              <div className="text-sm font-semibold">{c.author}</div>
              <div className="text-sm text-gray-700">{c.text}</div>
              <div className="text-xs text-gray-400 mt-1">{new Date(c.createdAt).toLocaleString()}</div>
            </div>
            <div>
              <button className="text-xs text-red-500" onClick={() => onDelete(c.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          className="flex-1 p-2 border rounded"
          placeholder="Write a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
        />
        <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={submit}>
          Comment
        </button>
      </div>
    </div>
  );
}

// Sample posts to show initial content
function samplePosts() {
  return [
    {
      id: "p_demo_1",
      author: { name: "Friend A", avatar: null },
      text: "Throwback to the old Facebook layout — classic times!",
      image: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      likes: 3,
      liked: false,
      comments: [
        { id: "c1", author: "Friend B", text: "Love this mockup!", createdAt: new Date().toISOString() }
      ]
    },
    {
      id: "p_demo_2",
      author: { name: "Maksud (Old Facebook)", avatar: null },
      text: "Testing image upload — drop a nice cover photo!",
      image: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      likes: 7,
      liked: false,
      comments: []
    }
  ];
}
