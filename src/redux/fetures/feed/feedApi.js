// src/redux/features/feed/feedApi.js
import { apiSlice } from "../../api/apiSlice";

export const feedApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // ---- Posts ----
    getFeed: builder.query({
      query: ({ page = 1, limit = 10 } = {}) =>
        `/v1/posts?page=${page}&limit=${limit}`,
      transformResponse: (response) => {
        console.log("API Response:", response); // Debug log
        return response.data?.attributes || response.data || response;
      },
      providesTags: ["Feed"],
    }),

    createPost: builder.mutation({
      query: (formData) => ({
        url: "/v1/posts",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response) =>
        response.data?.attributes || response.data,
      invalidatesTags: ["Feed"],
    }),

    deletePost: builder.mutation({
      query: (postId) => ({
        url: `/v1/posts/${postId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Feed"],
    }),

    toggleLikePost: builder.mutation({
      query: (postId) => ({
        url: `/v1/posts/${postId}/like`,
        method: "POST",
      }),
      transformResponse: (response) =>
        response.data?.attributes || response.data,
    }),

    getPostLikers: builder.query({
      query: ({ postId, page = 1, limit = 20 }) =>
        `/v1/posts/${postId}/likes?page=${page}&limit=${limit}`,
      transformResponse: (response) =>
        response.data?.attributes || response.data,
    }),

    // ---- Comments & replies ----
    createComment: builder.mutation({
      query: ({ postId, text, parentCommentId }) => ({
        url: `/v1/posts/${postId}/comments`,
        method: "POST",
        body: parentCommentId ? { text, parentCommentId } : { text },
      }),
      transformResponse: (response) =>
        response.data?.attributes || response.data,
      invalidatesTags: (result, error, { postId }) => [
        { type: "Comments", id: postId },
      ],
    }),

    getComments: builder.query({
      query: ({ postId, page = 1, limit = 10 }) =>
        `/v1/posts/${postId}/comments?page=${page}&limit=${limit}`,
      transformResponse: (response) =>
        response.data?.attributes || response.data,
      providesTags: (result, error, { postId }) => [
        { type: "Comments", id: postId },
      ],
    }),

    getReplies: builder.query({
      query: ({ commentId, page = 1, limit = 10 }) =>
        `/v1/comments/${commentId}/replies?page=${page}&limit=${limit}`,
      transformResponse: (response) =>
        response.data?.attributes || response.data,
      providesTags: (result, error, { commentId }) => [
        { type: "Replies", id: commentId },
      ],
    }),

    deleteComment: builder.mutation({
      query: (commentId) => ({
        url: `/v1/comments/${commentId}`,
        method: "DELETE",
      }),
    }),

    toggleLikeComment: builder.mutation({
      query: (commentId) => ({
        url: `/v1/comments/${commentId}/like`,
        method: "POST",
      }),
      transformResponse: (response) =>
        response.data?.attributes || response.data,
    }),

    getCommentLikers: builder.query({
      query: ({ commentId, page = 1, limit = 20 }) =>
        `/v1/comments/${commentId}/likes?page=${page}&limit=${limit}`,
      transformResponse: (response) =>
        response.data?.attributes || response.data,
    }),
  }),
});

export const {
  useGetFeedQuery,
  useCreatePostMutation,
  useDeletePostMutation,
  useToggleLikePostMutation,
  useGetPostLikersQuery,
  useCreateCommentMutation,
  useGetCommentsQuery,
  useGetRepliesQuery,
  useDeleteCommentMutation,
  useToggleLikeCommentMutation,
  useGetCommentLikersQuery,
} = feedApi;

// // src/redux/features/feed/feedApi.js
// import { apiSlice } from "../../api/apiSlice";

// export const feedApi = apiSlice.injectEndpoints({
//   endpoints: (builder) => ({
//     // ---- Posts ----
//     getFeed: builder.query({
//       query: ({ page = 1, limit = 500 } = {}) =>
//         `/v1/posts?page=${page}&limit=${limit}`,
//       transformResponse: (response) => response.data.attributes,
//     }),

//     createPost: builder.mutation({
//       query: (formData) => ({
//         url: "/v1/posts",
//         method: "POST",
//         body: formData,
//       }),
//       transformResponse: (response) => response.data.attributes,
//     }),

//     deletePost: builder.mutation({
//       query: (postId) => ({
//         url: `/v1/posts/${postId}`,
//         method: "DELETE",
//       }),
//     }),

//     toggleLikePost: builder.mutation({
//       query: (postId) => ({
//         url: `/v1/posts/${postId}/like`,
//         method: "POST",
//       }),
//       transformResponse: (response) => response.data.attributes,
//     }),

//     getPostLikers: builder.query({
//       query: ({ postId, page = 1, limit = 20 }) =>
//         `/v1/posts/${postId}/likes?page=${page}&limit=${limit}`,
//       transformResponse: (response) => response.data.attributes,
//     }),

//     // ---- Comments & replies ----
//     createComment: builder.mutation({
//       query: ({ postId, text, parentCommentId }) => ({
//         url: `/v1/posts/${postId}/comments`,
//         method: "POST",
//         body: parentCommentId ? { text, parentCommentId } : { text },
//       }),
//       transformResponse: (response) => response.data.attributes,
//       invalidatesTags: (result, error, { postId }) => [
//         { type: "Comments", id: postId },
//       ],
//     }),

//     getComments: builder.query({
//       query: ({ postId, page = 1, limit = 10 }) =>
//         `/v1/posts/${postId}/comments?page=${page}&limit=${limit}`,
//       transformResponse: (response) => response.data.attributes,
//       providesTags: (result, error, { postId }) => [
//         { type: "Comments", id: postId },
//       ],
//     }),

//     getReplies: builder.query({
//       query: ({ commentId, page = 1, limit = 10 }) =>
//         `/v1/comments/${commentId}/replies?page=${page}&limit=${limit}`,
//       transformResponse: (response) => response.data.attributes,
//       providesTags: (result, error, { commentId }) => [
//         { type: "Replies", id: commentId },
//       ],
//     }),

//     deleteComment: builder.mutation({
//       query: (commentId) => ({
//         url: `/v1/comments/${commentId}`,
//         method: "DELETE",
//       }),
//     }),

//     toggleLikeComment: builder.mutation({
//       query: (commentId) => ({
//         url: `/v1/comments/${commentId}/like`,
//         method: "POST",
//       }),
//       transformResponse: (response) => response.data.attributes,
//     }),

//     getCommentLikers: builder.query({
//       query: ({ commentId, page = 1, limit = 20 }) =>
//         `/v1/comments/${commentId}/likes?page=${page}&limit=${limit}`,
//       transformResponse: (response) => response.data.attributes,
//     }),
//   }),
// });

// export const {
//   useGetFeedQuery,
//   useCreatePostMutation,
//   useDeletePostMutation,
//   useToggleLikePostMutation,
//   useGetPostLikersQuery,
//   useCreateCommentMutation,
//   useGetCommentsQuery,
//   useGetRepliesQuery,
//   useDeleteCommentMutation,
//   useToggleLikeCommentMutation,
//   useGetCommentLikersQuery,
// } = feedApi;
