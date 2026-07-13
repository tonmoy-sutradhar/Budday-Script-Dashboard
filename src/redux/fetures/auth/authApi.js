// src/redux/features/auth/authApi.js
import { apiSlice } from "../../api/apiSlice";

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (body) => ({
        url: "/v1/auth/register",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Profile"],
    }),

    login: builder.mutation({
      query: (body) => ({
        url: "/v1/auth/login",
        method: "POST",
        body,
      }),
      // save the access token as soon as login succeeds
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const token = data?.data?.attributes?.tokens?.access?.token;
          if (token) {
            localStorage.setItem("token", token);
          }
        } catch (err) {
          // login failed — nothing to store, error is handled where the hook is called
        }
      },
      invalidatesTags: ["Profile"],
    }),

    getProfile: builder.query({
      query: () => "/v1/users/self/in",
      providesTags: ["Profile"],
    }),
  }),
});

export const { useRegisterMutation, useLoginMutation, useGetProfileQuery } =
  authApi;
