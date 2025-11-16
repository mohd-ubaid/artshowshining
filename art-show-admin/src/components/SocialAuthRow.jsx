import React, { useEffect } from "react";
import { Stack, Button } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import AppleIcon from "@mui/icons-material/Apple";
import FacebookIcon from "@mui/icons-material/Facebook";
import GoogleSignIn from "./GoogleSignIn.jsx";

const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID;
const APPLE_REDIRECT_URI = import.meta.env.VITE_APPLE_REDIRECT_URI;
const FB_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID;

function getAppleAuthUrl() {
  const params = new URLSearchParams({
    response_type: "code",
    response_mode: "form_post",
    client_id: APPLE_CLIENT_ID || "",
    redirect_uri: APPLE_REDIRECT_URI || "",
    scope: "name email",
    state: crypto?.randomUUID?.() || String(Date.now()),
  });
  return `https://appleid.apple.com/auth/authorize?${params.toString()}`;
}

function initFacebookIfNeeded() {
  if (window.FB?._initialized) return;
  if (!window.FB || !FB_APP_ID) return;
  window.FB.init({
    appId: FB_APP_ID,
    cookie: true,
    xfbml: false,
    version: "v20.0",
  });
  window.FB._initialized = true;
}

export default function SocialAuthRow({ onGoogleSuccess, onAppleStart, onFacebookSuccess, onError }) {
  useEffect(() => {
    // try init FB when SDK is ready
    const t = setInterval(() => {
      if (window.FB) {
        initFacebookIfNeeded();
        clearInterval(t);
      }
    }, 300);
    return () => clearInterval(t);
  }, []);

  const handleApple = () => {
    if (!APPLE_CLIENT_ID || !APPLE_REDIRECT_URI) {
      onError?.("Apple Sign-In not configured. Set VITE_APPLE_CLIENT_ID and VITE_APPLE_REDIRECT_URI.");
      return;
    }
    onAppleStart?.();
    window.location.href = getAppleAuthUrl(); // redirect to Apple
  };

  const handleFacebook = () => {
    if (!window.FB) {
      onError?.("Facebook SDK not loaded yet.");
      return;
    }
    initFacebookIfNeeded();
    window.FB.login(
      (res) => {
        if (res.authResponse) {
          // You’ll typically send res.authResponse.accessToken to your backend to verify.
          onFacebookSuccess?.(res.authResponse);
        } else {
          onError?.("Facebook sign-in was cancelled or failed.");
        }
      },
      { scope: "public_profile,email" }
    );
  };

  return (
    <Stack spacing={1.5}>
      {/* Google official button */}
      <GoogleSignIn onSuccess={onGoogleSuccess} />

      {/* Apple */}
      <Button onClick={handleApple} variant="outlined" fullWidth startIcon={<AppleIcon />}>
        Sign in with Apple
      </Button>

      {/* Meta / Facebook */}
      <Button onClick={handleFacebook} variant="outlined" fullWidth startIcon={<FacebookIcon />}>
        Continue with Facebook
      </Button>
    </Stack>
  );
}
