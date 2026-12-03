import React from 'react'

/* eslint-disable @next/next/no-img-element */
export const AdminLogo: React.FC = () => (
  <div className="acm-admin-logo">
    <img alt="ACM MJCET Student Chapter" className="acm-admin-logo--light" src="/logo-navy.png" />
    <img alt="ACM MJCET Student Chapter" className="acm-admin-logo--dark" src="/logo-white.png" />
  </div>
)

export const AdminIcon: React.FC = () => (
  <img alt="ACM MJCET" className="acm-admin-icon" src="/icon-512.png" />
)
