import React, { useEffect, useState } from 'react';

interface TypingRolesProps {
  roles: string[];
}

export const TypingRoles: React.FC<TypingRolesProps> = ({ roles }) => {
  const validRoles = roles.filter((r) => r && r.trim().length > 0);
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setRoleIndex(0);
    setDisplayText('');
    setIsDeleting(false);
  }, [roles]);

  useEffect(() => {
    if (validRoles.length === 0) return;

    const currentRole = validRoles[roleIndex % validRoles.length];

    if (validRoles.length === 1) {
      setDisplayText(currentRole);
      return;
    }

    const typingSpeed = isDeleting ? 35 : 68;
    const pauseAfterTyped = 2000;
    const pauseAfterDeleted = 240;

    let timer: number;

    if (!isDeleting && displayText === currentRole) {
      timer = window.setTimeout(() => setIsDeleting(true), pauseAfterTyped);
    } else if (isDeleting && displayText === '') {
      timer = window.setTimeout(() => {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % validRoles.length);
      }, pauseAfterDeleted);
    } else {
      timer = window.setTimeout(() => {
        const nextText = isDeleting
          ? currentRole.slice(0, displayText.length - 1)
          : currentRole.slice(0, displayText.length + 1);
        setDisplayText(nextText);
      }, typingSpeed);
    }

    return () => window.clearTimeout(timer);
  }, [displayText, isDeleting, roleIndex, validRoles]);

  if (validRoles.length === 0) return null;

  return (
    <span className="inline-flex items-center font-semibold text-emerald-700">
      <span>{displayText}</span>
      <span
        aria-hidden="true"
        className="ml-0.5 inline-block h-4 w-[1.8px] bg-emerald-500 animate-pulse"
      />
    </span>
  );
};
