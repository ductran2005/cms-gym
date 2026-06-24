# Supabase setup

## Database

Run these files in Supabase SQL Editor, in this order:

1. `supabase/schema.sql`
2. `supabase/seed.sql`
3. `supabase/auth.sql`

The auth file creates `cms_admins`, grants `admin@gmail.com` the `owner` role, and stores the CMS password `admin123`.

## CMS login

The CMS login uses `public.cms_admins` directly:

- Email column: `admin@gmail.com`
- Password column: `password`
- Role column: `role`
- Active flag: `is_active`

You do not need to create a Supabase Authentication user for this demo login flow.

## Local env

`.env.local` must contain:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Restart `npm run dev` after changing env values.
