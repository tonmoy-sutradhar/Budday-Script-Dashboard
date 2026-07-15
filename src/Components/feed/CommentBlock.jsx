// src/components/feed/CommentBlock.jsx
"use client";
import React, { useState } from "react";
import { Mic, ImageIcon } from "lucide-react";
import {
  useGetRepliesQuery,
  useToggleLikeCommentMutation,
  useCreateCommentMutation,
} from "../../redux/fetures/feed/feedApi";

const timeAgo = (dateString) => {
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
};

const Avatar = ({ src, name, size = 32 }) => (
  <img
    src={
      src ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "U")}&background=random`
    }
    alt={name}
    style={{ width: size, height: size }}
    className="rounded-full object-cover"
  />
);

const CommentBlock = ({ comment, postId }) => {
  const [showReplies, setShowReplies] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [liked, setLiked] = useState(comment.isLiked);
  const [likesCount, setLikesCount] = useState(comment.likesCount);

  const [toggleLikeComment] = useToggleLikeCommentMutation();
  const [createComment, { isLoading: isReplying }] = useCreateCommentMutation();

  const { data: repliesData, isFetching: repliesLoading } = useGetRepliesQuery(
    { commentId: comment.id },
    { skip: !showReplies },
  );

  const handleLike = async () => {
    setLiked((prev) => !prev);
    setLikesCount((prev) => (liked ? prev - 1 : prev + 1));
    try {
      await toggleLikeComment(comment.id).unwrap();
    } catch {
      // revert on failure
      setLiked((prev) => !prev);
      setLikesCount((prev) => (liked ? prev + 1 : prev - 1));
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      await createComment({
        postId,
        text: replyText,
        parentCommentId: comment.id,
      }).unwrap();
      setReplyText("");
      setReplyOpen(false);
      setShowReplies(true);
    } catch {
      // no-op — keep the draft so the user can retry
    }
  };

  return (
    <div className="flex gap-3">
      <Avatar
        src={comment.author?.image}
        name={`${comment.author?.firstName} ${comment.author?.lastName}`}
      />
      <div className="flex-1">
        <div className="rounded-2xl bg-gray-100 px-4 py-2">
          <p className="text-sm font-semibold text-gray-800">
            {comment.author?.firstName} {comment.author?.lastName}
          </p>
          <p className="text-sm text-gray-700">{comment.text}</p>
        </div>

        <div className="mt-1 flex items-center gap-4 pl-1 text-xs text-gray-500">
          <button
            onClick={handleLike}
            className={liked ? "font-semibold text-blue-600" : ""}
          >
            Like
          </button>
          <button onClick={() => setReplyOpen((v) => !v)}>Reply</button>
          <span>{timeAgo(comment.createdAt)}</span>
          {likesCount > 0 && (
            <span className="ml-auto flex items-center gap-1 rounded-full bg-white px-2 py-0.5 shadow">
              👍❤️ {likesCount}
            </span>
          )}
        </div>

        {comment.repliesCount > 0 && !showReplies && (
          <button
            onClick={() => setShowReplies(true)}
            className="mt-2 pl-1 text-xs font-medium text-gray-500 hover:underline"
          >
            View {comment.repliesCount} repl
            {comment.repliesCount > 1 ? "ies" : "y"}
          </button>
        )}

        {showReplies && (
          <div className="mt-3 space-y-3 pl-4">
            {repliesLoading && (
              <p className="text-xs text-gray-400">Loading replies...</p>
            )}
            {repliesData?.results?.map((reply) => (
              <div key={reply.id} className="flex gap-2">
                <Avatar
                  src={reply.author?.image}
                  name={`${reply.author?.firstName} ${reply.author?.lastName}`}
                  size={26}
                />
                <div className="rounded-2xl bg-gray-100 px-3 py-1.5">
                  <p className="text-xs font-semibold text-gray-800">
                    {reply.author?.firstName} {reply.author?.lastName}
                  </p>
                  <p className="text-xs text-gray-700">{reply.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {replyOpen && (
          <form
            onSubmit={handleReplySubmit}
            className="mt-2 flex items-center gap-2 pl-1"
          >
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply"
              className="flex-1 rounded-full bg-gray-100 px-4 py-1.5 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={isReplying}
              className="text-sm font-semibold text-blue-600 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default CommentBlock;
