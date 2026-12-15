/**
 * Supabase Architecture & Integration Contract
 *
 * This application is structured so that Supabase can replace the local mock storage
 * seamlessly in the next phase without modifying UI components.
 *
 * SQL Schema Required for Supabase:
 * ---------------------------------
 * 1. Table: `products`
 *    id text primary key,
 *    name text not null,
 *    hindi_name text,
 *    category text not null,
 *    description text,
 *    image text not null,
 *    in_stock boolean default true,
 *    stock_quantity numeric default 50,
 *    is_popular boolean default false,
 *    is_seasonal boolean default false,
 *    is_organic boolean default false,
 *    rating numeric default 4.8,
 *    review_count integer default 10,
 *    origin text,
 *    harvest_time text,
 *    allowed_unit_types text[] default '{kg,g}',
 *    default_unit text default 'kg',
 *    unit_options jsonb not null,
 *    nutrition jsonb,
 *    created_at timestamp with time zone default timezone('utc'::text, now())
 *
 * 2. Table: `orders`
 *    id uuid default gen_random_uuid() primary key,
 *    display_id text not null,
 *    customer_id uuid references auth.users(id),
 *    customer_name text not null,
 *    customer_phone text not null,
 *    delivery_address jsonb not null,
 *    items jsonb not null,
 *    subtotal numeric not null,
 *    delivery_fee numeric default 0,
 *    packaging_fee numeric default 5,
 *    discount numeric default 0,
 *    coupon_code text,
 *    total numeric not null,
 *    status text default 'placed',
 *    delivery_slot text not null,
 *    delivery_instructions text,
 *    payment_method text not null,
 *    payment_status text default 'pending',
 *    status_history jsonb default '[]',
 *    delivery_partner jsonb,
 *    created_at timestamp with time zone default timezone('utc'::text, now())
 *
 * 3. Table: `profiles`
 *    id uuid references auth.users(id) on delete cascade primary key,
 *    full_name text,
 *    phone text,
 *    role text default 'customer' check (role in ('customer', 'admin')),
 *    addresses jsonb default '[]',
 *    created_at timestamp with time zone default timezone('utc'::text, now())
 */

export interface SupabaseConfig {
  isConfigured: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export const getSupabaseConfig = (): SupabaseConfig => {
  // Check if client provided environment variables
  const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  return {
    isConfigured: Boolean(supabaseUrl && supabaseAnonKey),
    supabaseUrl,
    supabaseAnonKey
  };
};

export const SUPABASE_SETUP_GUIDE = `
To connect Supabase in the next integration phase:
1. Create a Supabase project at https://database.new
2. Run the SQL schema provided in src/services/supabaseConfig.ts in the Supabase SQL Editor.
3. Enable Row Level Security (RLS) with customer reading their own orders and admin reading all.
4. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.
`;
