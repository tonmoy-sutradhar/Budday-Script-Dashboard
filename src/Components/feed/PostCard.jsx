// src/components/feed/PostCard.jsx
"use client";
import React, { useState } from "react";
import { MessageSquare, Share2, Mic, ImageIcon } from "lucide-react";
import {
  useToggleLikePostMutation,
  useGetCommentsQuery,
  useCreateCommentMutation,
} from "../../redux/fetures/feed/feedApi";
import { getMediaUrl } from "../../utils/getMediaUrl";
import CommentBlock from "./CommentBlock";

const timeAgo = (dateString) => {
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600)
    return `${Math.floor(diff / 60)} minute${Math.floor(diff / 60) > 1 ? "s" : ""} ago`;
  if (diff < 86400)
    return `${Math.floor(diff / 3600)} hour${Math.floor(diff / 3600) > 1 ? "s" : ""} ago`;
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? "s" : ""} ago`;
};

const Avatar = ({ src, name, size = 40 }) => (
  <img
    src={
      getMediaUrl(src) ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "U")}&background=random`
    }
    alt={name}
    style={{ width: size, height: size }}
    className="rounded-full object-cover"
  />
);

const PostCard = ({ post }) => {
  const [liked, setLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState("");

  const [toggleLikePost] = useToggleLikePostMutation();
  const [createComment, { isLoading: isCommenting }] =
    useCreateCommentMutation();
  const { data: commentsData, isFetching: commentsLoading } =
    useGetCommentsQuery({ postId: post.id }, { skip: !commentsOpen });

  const handleLike = async () => {
    setLiked((prev) => !prev);
    setLikesCount((prev) => (liked ? prev - 1 : prev + 1));
    try {
      await toggleLikePost(post.id).unwrap();
    } catch {
      setLiked((prev) => !prev);
      setLikesCount((prev) => (liked ? prev + 1 : prev - 1));
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await createComment({ postId: post.id, text: commentText }).unwrap();
      setCommentText("");
      setCommentsOpen(true);
    } catch {
      // keep the draft on failure
    }
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      {/* header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar
            src={post.author?.image}
            name={`${post.author?.firstName} ${post.author?.lastName}`}
          />
          <div>
            <p className="font-semibold text-gray-800">
              {post.author?.firstName} {post.author?.lastName}
            </p>
            <p className="text-xs text-gray-400">
              {timeAgo(post.createdAt)} ·{" "}
              {post.visibility === "private" ? "Only me" : "Public"}
            </p>
          </div>
        </div>
        <button className="text-gray-400">⋮</button>
      </div>

      {/* text */}
      {post.text && <p className="mt-4 text-sm text-gray-700">{post.text}</p>}

      {/* image */}
      {post.image?.url && (
        <div className="mt-4 overflow-hidden rounded-xl">
          <img
            src={getMediaUrl(post.image.url)}
            alt="post"
            className="w-full object-cover"
          />
        </div>
      )}

      {/* likes / comments / shares summary */}
      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-1">
          {likesCount > 0 && (
            <>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] text-white">
                👍
              </span>
              <span>{likesCount}</span>
            </>
          )}
        </div>
        <div className="flex gap-4">
          <span>
            {post.commentsCount} Comment{post.commentsCount !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* action bar */}
      <div className="mt-3 grid grid-cols-3 gap-2 border-y border-gray-100 py-2 text-sm">
        <button
          onClick={handleLike}
          className={`flex items-center justify-center gap-2 rounded-lg py-1.5 hover:bg-gray-50 ${
            liked ? "font-semibold text-blue-600" : "text-gray-600"
          }`}
        >
          👍 Like
        </button>
        <button
          onClick={() => setCommentsOpen((v) => !v)}
          className="flex items-center justify-center gap-2 rounded-lg py-1.5 text-gray-600 hover:bg-gray-50"
        >
          <MessageSquare size={16} /> Comment
        </button>
        <button className="flex items-center justify-center gap-2 rounded-lg py-1.5 text-gray-600 hover:bg-gray-50">
          <Share2 size={16} /> Share
        </button>
      </div>

      {/* new comment input */}
      <form
        onSubmit={handleCommentSubmit}
        className="mt-4 flex items-center gap-3"
      >
        <Avatar name="You" size={32} />
        <div className="flex flex-1 items-center gap-2 rounded-full bg-gray-100 px-4 py-2">
          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write a comment"
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <Mic size={16} className="text-gray-400" />
          <ImageIcon size={16} className="text-gray-400" />
        </div>
        <button
          type="submit"
          disabled={isCommenting}
          className="text-sm font-semibold text-blue-600 disabled:opacity-50"
        >
          Post
        </button>
      </form>

      {/* comments list */}
      {commentsOpen && (
        <div className="mt-4 space-y-4">
          {commentsLoading && (
            <p className="text-xs text-gray-400">Loading comments...</p>
          )}
          {commentsData?.results?.map((comment) => (
            <CommentBlock key={comment.id} comment={comment} postId={post.id} />
          ))}
          {commentsData?.results?.length === 0 && (
            <p className="text-xs text-gray-400">
              No comments yet — be the first to comment.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PostCard;
