"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import {
  Search,
  Home,
  Users,
  Bell,
  MessageCircle,
  ChevronDown,
  PlayCircle,
  BarChart2,
  UserPlus,
  Bookmark,
  Users2,
  Gamepad2,
  Settings,
  Save,
  ImageIcon,
  Video,
  Calendar,
  FileText,
  Send,
  LogOut,
} from "lucide-react";
import {
  useGetFeedQuery,
  useCreatePostMutation,
} from "../../redux/fetures/feed/feedApi";
import { apiSlice } from "../../redux/api/apiSlice";
import PostCard from "../../Components/feed/PostCard";
import { useGetProfileQuery } from "../../redux/fetures/auth/authApi";
import { getMediaUrl } from "../../utils/getMediaUrl";

const stories = [
  { id: 1, name: "Ryan Roslansky", img: "https://i.pravatar.cc/150?img=12" },
  { id: 2, name: "Ryan Roslansky", img: "https://i.pravatar.cc/150?img=13" },
  { id: 3, name: "Ryan Roslansky", img: "https://i.pravatar.cc/150?img=14" },
];

const suggestedPeople = [
  {
    id: 1,
    name: "Steve Jobs",
    title: "CEO of Apple",
    img: "https://i.pravatar.cc/150?img=1",
  },
  {
    id: 2,
    name: "Ryan Roslansky",
    title: "CEO of Linkedin",
    img: "https://i.pravatar.cc/150?img=12",
  },
  {
    id: 3,
    name: "Dylan Field",
    title: "CEO of Figma",
    img: "https://i.pravatar.cc/150?img=15",
  },
];

const friends = [
  {
    id: 1,
    name: "Steve Jobs",
    title: "CEO of Apple",
    img: "https://i.pravatar.cc/150?img=1",
    time: "5 minute ago",
    online: false,
  },
  {
    id: 2,
    name: "Ryan Roslansky",
    title: "CEO of Linkedin",
    img: "https://i.pravatar.cc/150?img=12",
    online: true,
  },
  {
    id: 3,
    name: "Dylan Field",
    title: "CEO of Figma",
    img: "https://i.pravatar.cc/150?img=15",
    online: true,
  },
  {
    id: 4,
    name: "Steve Jobs",
    title: "CEO of Apple",
    img: "https://i.pravatar.cc/150?img=1",
    time: "5 minute ago",
    online: false,
  },
  {
    id: 5,
    name: "Ryan Roslansky",
    title: "CEO of Linkedin",
    img: "https://i.pravatar.cc/150?img=12",
    online: true,
  },
  {
    id: 6,
    name: "Dylan Field",
    title: "CEO of Figma",
    img: "https://i.pravatar.cc/150?img=15",
    online: true,
  },
];

const explore = [
  { icon: PlayCircle, label: "Learning", badge: "New" },
  { icon: BarChart2, label: "Insights" },
  { icon: UserPlus, label: "Find friends" },
  { icon: Bookmark, label: "Bookmarks" },
  { icon: Users2, label: "Group" },
  { icon: Gamepad2, label: "Gaming", badge: "New" },
  { icon: Settings, label: "Settings" },
  { icon: Save, label: "Save post" },
];

const LIMIT = 50; // Maximum allowed by backend

const FeedPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [totalPosts, setTotalPosts] = useState(0);
  const loadMoreRef = useRef(null);
  const loadedPages = useRef(new Set());

  // ---- Auth guard: no token -> straight to /login ----
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setCheckingAuth(false);
  }, [router]);

  // Get user profile data
  const { data: profileData } = useGetProfileQuery(undefined, {
    skip: checkingAuth,
  });

  const user = profileData?.data?.attributes?.user;
  const userInitial = user?.firstName?.[0] || user?.email?.[0] || "U";
  const fullName = user ? `${user.firstName} ${user.lastName}` : "User";

  // Get feed with pagination
  const { data, isFetching, isError, refetch } = useGetFeedQuery(
    { page, limit: LIMIT },
    { skip: checkingAuth },
  );

  const [createPost, { isLoading: isPosting }] = useCreatePostMutation();

  // Process feed data and accumulate posts
  useEffect(() => {
    if (data && !loadedPages.current.has(page)) {
      loadedPages.current.add(page);

      let postsData = [];
      let total = 0;

      // Extract posts and total from response
      if (data.results) {
        postsData = data.results;
        total = data.total || data.totalResults || data.totalCount || 0;
      } else if (Array.isArray(data)) {
        postsData = data;
        total = data.length;
      } else if (data.data && Array.isArray(data.data)) {
        postsData = data.data;
        total = data.total || data.data.length;
      } else {
        postsData = data.posts || data.items || [];
        total = data.total || postsData.length;
      }

      // Avoid duplicates
      setPosts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNewPosts = postsData.filter((p) => !existingIds.has(p.id));
        return [...prev, ...uniqueNewPosts];
      });

      setTotalPosts(total);

      // Check if we have more pages
      const totalPages =
        data.totalPages || data.pages || Math.ceil(total / LIMIT);
      setHasMore(page < totalPages);

      setIsLoadingAll(false);
    }
  }, [data, page]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || isFetching || isLoadingAll) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !isFetching &&
          !isLoadingAll
        ) {
          setIsLoadingAll(true);
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1, rootMargin: "100px" },
    );

    observer.observe(loadMoreRef.current);

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [hasMore, isFetching, isLoadingAll]);

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imageFile) return;
    const formData = new FormData();
    formData.append("text", text);
    formData.append("visibility", "public");
    if (imageFile) formData.append("image", imageFile);

    try {
      await createPost(formData).unwrap();
      setText("");
      setImageFile(null);

      // Reset pagination state but keep existing posts
      loadedPages.current.clear();
      setPage(1);
      setHasMore(true);

      // Refetch the first page to get the new post
      const result = await refetch();

      // If we have new data, prepend the new post to existing posts
      if (result.data) {
        let newPosts = [];
        if (result.data.results) {
          newPosts = result.data.results;
        } else if (Array.isArray(result.data)) {
          newPosts = result.data;
        } else if (result.data.data && Array.isArray(result.data.data)) {
          newPosts = result.data.data;
        } else {
          newPosts = result.data.posts || result.data.items || [];
        }

        // Update total posts count
        const total =
          result.data.total ||
          result.data.totalResults ||
          result.data.totalCount ||
          0;
        setTotalPosts(total);

        // Merge new posts with existing ones, avoiding duplicates
        setPosts((prev) => {
          const newPostIds = new Set(newPosts.map((p) => p.id));
          // Remove any posts that are already in the new posts list (to avoid duplicates)
          const filteredPrev = prev.filter((p) => !newPostIds.has(p.id));
          // Combine: new posts first (newest), then the rest
          return [...newPosts, ...filteredPrev];
        });

        // Check if we have more pages
        const totalPages =
          result.data.totalPages ||
          result.data.pages ||
          Math.ceil(total / LIMIT);
        setHasMore(1 < totalPages);
      }
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  // ---- Logout: clear token, clear cached RTK Query data, go to /login ----
  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(apiSlice.util.resetApiState());
    router.replace("/login");
  };

  // Avoid flashing feed content before the auth check finishes
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f3f5f9]">
        <p className="text-sm text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3f5f9]">
      {/* Top navbar (static) */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white px-8 py-3">
        <div className="flex items-center gap-1 text-xl font-bold">
          <span className="text-blue-600">Buddy</span>
          <span className="text-gray-800">Script</span>
        </div>

        <div className="relative w-[420px]">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            placeholder="input search text"
            className="w-full rounded-full bg-gray-100 py-2.5 pl-11 pr-4 text-sm outline-none"
          />
        </div>

        <div className="flex items-center gap-6">
          <Home
            size={22}
            className="border-b-2 border-blue-600 pb-1 text-blue-600"
          />
          <Users size={22} className="text-gray-500" />
          <div className="relative">
            <Bell size={22} className="text-gray-500" />
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
              6
            </span>
          </div>
          <div className="relative">
            <MessageCircle size={22} className="text-gray-500" />
            <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
              2
            </span>
          </div>

          {/* Profile + logout dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="flex items-center gap-2"
            >
              {user?.image ? (
                <img
                  src={getMediaUrl(user.image)}
                  className="h-8 w-8 rounded-full object-cover"
                  alt="profile"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-sm font-semibold text-white">
                  {userInitial.toUpperCase()}
                </div>
              )}
              <span className="text-sm font-medium text-gray-700">
                {fullName}
              </span>
              <ChevronDown size={16} className="text-gray-400" />
            </button>

            {profileMenuOpen && (
              <>
                {/* backdrop to close on outside click */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setProfileMenuOpen(false)}
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-lg border border-gray-100 bg-white shadow-lg">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1680px] grid-cols-1 gap-6 px-8 py-6 lg:grid-cols-[280px_1fr_280px]">
        {/* Left sidebar — static */}
        <aside className="space-y-6">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-lg font-bold text-gray-800">Explore</h3>
            <ul className="space-y-3">
              {explore.map(({ icon: Icon, label, badge }) => (
                <li
                  key={label}
                  className="flex cursor-pointer items-center justify-between text-gray-600 hover:text-blue-600"
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    {label}
                  </span>
                  {badge && (
                    <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-semibold text-white">
                      {badge}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">
                Suggested People
              </h3>
              <button className="text-sm text-blue-600">See All</button>
            </div>
            <ul className="space-y-4">
              {suggestedPeople.map((p) => (
                <li key={p.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.img}
                      className="h-9 w-9 rounded-full object-cover"
                      alt={p.name}
                    />
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {p.name}
                      </p>
                      <p className="text-xs text-gray-400">{p.title}</p>
                    </div>
                  </div>
                  <button className="rounded-md border border-gray-200 px-3 py-1 text-xs text-gray-600">
                    Connect
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">Events</h3>
              <button className="text-sm text-blue-600">See all</button>
            </div>
            <div className="h-24 rounded-xl bg-gray-100" />
          </div>
        </aside>

        {/* Middle — dynamic feed */}
        <main className="space-y-6">
          {/* stories row — static */}
          <div className="flex gap-3 overflow-x-auto">
            <div className="relative h-44 w-32 flex-shrink-0 overflow-hidden rounded-xl bg-gray-800">
              <img
                src="https://i.pravatar.cc/300?img=8"
                className="h-full w-full object-cover opacity-70"
                alt="story"
              />
              <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 text-lg text-white">
                +
              </span>
              <span className="absolute bottom-2 left-0 w-full text-center text-xs font-medium text-white">
                Your Story
              </span>
            </div>
            {stories.map((s) => (
              <div
                key={s.id}
                className="relative h-44 w-32 flex-shrink-0 overflow-hidden rounded-xl"
              >
                <img
                  src={s.img}
                  className="h-full w-full object-cover"
                  alt={s.name}
                />
                <span className="absolute bottom-2 left-0 w-full px-2 text-center text-xs font-medium text-white">
                  {s.name}
                </span>
              </div>
            ))}
          </div>

          {/* create post — dynamic */}
          <form
            onSubmit={handlePostSubmit}
            className="rounded-2xl bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              {user?.image ? (
                <img
                  src={getMediaUrl(user.image)}
                  className="h-10 w-10 rounded-full object-cover"
                  alt="profile"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-sm font-semibold text-white">
                  {userInitial.toUpperCase()}
                </div>
              )}
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write something ..."
                className="flex-1 text-sm text-gray-600 outline-none"
              />
            </div>
            {imageFile && (
              <p className="mt-2 pl-14 text-xs text-gray-500">
                {imageFile.name} selected
              </p>
            )}
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
              <div className="flex gap-6 text-sm text-gray-500">
                <label className="flex cursor-pointer items-center gap-2">
                  <ImageIcon size={18} /> Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                </label>
                <span className="flex items-center gap-2">
                  <Video size={18} /> Video
                </span>
                <span className="flex items-center gap-2">
                  <Calendar size={18} /> Event
                </span>
                <span className="flex items-center gap-2">
                  <FileText size={18} /> Article
                </span>
              </div>
              <button
                type="submit"
                disabled={isPosting}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Send size={16} /> {isPosting ? "Posting..." : "Post"}
              </button>
            </div>
          </form>

          {/* Error state */}
          {isError && posts.length === 0 && (
            <div className="rounded-2xl bg-white p-6 text-center">
              <p className="text-red-500">
                Failed to load posts. Please try again.
              </p>
              <button
                onClick={() => refetch()}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          )}

          {/* Posts */}
          {posts.length === 0 && !isFetching && !isError && (
            <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
              <p className="text-lg">No posts yet</p>
              <p className="mt-2 text-sm">
                Be the first to share something! 🚀
              </p>
            </div>
          )}

          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}

          {/* Loading more indicator */}
          {isFetching && posts.length > 0 && (
            <div className="py-6 text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              <p className="mt-2 text-sm text-gray-400">
                Loading more posts...
              </p>
            </div>
          )}

          {/* End of feed */}
          {!hasMore && posts.length > 0 && (
            <div className="py-6 text-center">
              <p className="text-sm text-gray-400">
                🎉 You've seen all {totalPosts} posts
              </p>
            </div>
          )}

          {/* infinite-scroll sentinel */}
          {hasMore && <div ref={loadMoreRef} className="h-4" />}
        </main>

        {/* Right sidebar — static */}
        <aside className="space-y-6">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">
                You Might Like
              </h3>
              <button className="text-sm text-blue-600">See All</button>
            </div>
            <div className="flex items-center gap-3">
              <img
                src="https://i.pravatar.cc/150?img=33"
                className="h-12 w-12 rounded-full object-cover"
                alt="suggested"
              />
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Radovan SkillArena
                </p>
                <p className="text-xs text-gray-400">Founder & CEO at Trophy</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-lg border border-gray-200 py-2 text-sm text-gray-600">
                Ignore
              </button>
              <button className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white">
                Follow
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">Your Friends</h3>
              <button className="text-sm text-blue-600">See All</button>
            </div>
            <div className="relative mb-4">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                placeholder="input search text"
                className="w-full rounded-full bg-gray-100 py-2 pl-9 pr-4 text-sm outline-none"
              />
            </div>
            <ul className="space-y-4">
              {friends.map((f, i) => (
                <li key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={f.img}
                        className="h-9 w-9 rounded-full object-cover"
                        alt={f.name}
                      />
                      {f.online && (
                        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {f.name}
                      </p>
                      <p className="text-xs text-gray-400">{f.title}</p>
                    </div>
                  </div>
                  {f.time && (
                    <span className="text-xs text-gray-400">{f.time}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default FeedPage;
