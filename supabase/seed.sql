with target_user as (
  select id
  from public.users
  order by created_at desc
  limit 1
)
insert into public.orders (
  user_id,
  shopify_order_id,
  status,
  subtotal_amount,
  currency_code,
  tracking_number,
  tracking_url,
  estimated_delivery,
  line_items,
  shipping_address
)
select
  target_user.id,
  'SHOP-48219',
  'shipped',
  148.00,
  'USD',
  'LC78299102',
  'https://www.ups.com/track?tracknum=LC78299102',
  timezone('utc', now()) + interval '2 days',
  jsonb_build_array(
    jsonb_build_object(
      'title', 'Solar Mesh Runner',
      'quantity', 1,
      'price', 148.00
    )
  ),
  jsonb_build_object(
    'city', 'Austin',
    'country', 'US'
  )
from target_user
where not exists (
  select 1 from public.orders where shopify_order_id = 'SHOP-48219'
);

with target_user as (
  select id
  from public.users
  order by created_at desc
  limit 1
)
insert into public.wishlist (
  user_id,
  product_id,
  product_handle,
  title,
  image_url,
  price,
  currency_code
)
select
  target_user.id,
  'gid://shopify/Product/4',
  'vector-crossbody-pack',
  'Vector Crossbody Pack',
  'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=80',
  92.00,
  'USD'
from target_user
where not exists (
  select 1
  from public.wishlist
  where product_handle = 'vector-crossbody-pack'
    and user_id = target_user.id
);
