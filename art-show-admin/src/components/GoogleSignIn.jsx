import React, { useEffect, useRef } from "react";
import { useUser } from "../auth/UserContext.jsx";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function GoogleSignIn({
  theme = "outline",
  size = "large",
  text = "signin_with",
  onSuccess,
}) {
  const divRef = useRef(null);
  const { signInWithGoogleCredential } = useUser();

  useEffect(() => {
    if (!window.google || !divRef.current || !GOOGLE_CLIENT_ID) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => {
        if (response?.credential) {
          const user = signInWithGoogleCredential(response.credential);
          if (onSuccess) onSuccess(user);
        }
      },
      auto_select: false,
      ux_mode: "popup",
    });

    window.google.accounts.id.renderButton(divRef.current, {
      theme,
      size,
      text,
      shape: "pill",
      logo_alignment: "left",
      type: "standard",
    });
  }, [signInWithGoogleCredential, onSuccess]);

  return <div ref={divRef} />;
}

export default GoogleSignIn; // <-- important
