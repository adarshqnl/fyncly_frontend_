// lib/constants.js — Shared app-wide constants

export const PLAN_META = {
  free:       { label: 'Free',       credits: 1,  color: 'bg-gray-500/15 text-gray-400',     price: 0     },
  starter:    { label: 'Starter',    credits: 5,  color: 'bg-blue-500/15 text-blue-400',     price: 1999  },
  pro:        { label: 'Pro',        credits: 10, color: 'bg-yellow-500/15 text-yellow-400', price: 3999  },
  enterprise: { label: 'Enterprise', credits: 30, color: 'bg-purple-500/15 text-purple-400', price: 5999  },
}

export const PLANS = Object.keys(PLAN_META)

export const ROLES = {
  ADMIN:    'admin',
  CUSTOMER: 'customer',
}

export const ROUTES = {
  HOME:      '/',
  LOGIN:     '/login',
  REGISTER:  '/register',
  DASHBOARD: '/dashboard',
  ADMIN:     '/admin',
  PROFILE:   '/profile',
  UPGRADE:   '/upgrade',
  CONTACT:   '/contact',
  PRICING:   '/pricing',
  SERVICES:  '/services',
  BLOG:      '/blog',
}
