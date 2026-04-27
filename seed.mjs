import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('Fetching users...');
  const { data: profiles, error: profileErr } = await supabase.from('profiles').select('id').limit(1);
  
  let userId = profiles?.[0]?.id;
  if (!userId) {
    console.log('No users found in profiles. Inserting a dummy user...');
    userId = 'dummy-user-123';
    await supabase.from('profiles').upsert({
        id: userId,
        display_name: 'Test Volunteer',
        rank_level: 2,
        total_hours: 15
    });
  } else {
    console.log(`Using existing user: ${userId}`);
  }

  console.log('Inserting organization...');
  let orgId = 'dummy-org-123';
  await supabase.from('organizations').upsert({
      id: orgId,
      owner_id: userId,
      name: 'Green Earth Initiative',
      verified: true,
      description: 'We plant trees and clean beaches across the country.',
      logo_url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=200&h=200&fit=crop'
  });

  console.log('Inserting events...');
  const eventsToInsert = [
      {
          id: 'evt-1',
          organization_id: orgId,
          title: 'Beach Cleanup Drive',
          description: 'Join us for a massive beach cleanup at Juhu Beach. Gloves and bags will be provided.',
          category: 'environment',
          location_name: 'Juhu Beach, Mumbai',
          address: 'Juhu Tara Rd, Juhu, Mumbai, Maharashtra 400049',
          latitude: 19.0988,
          longitude: 72.8278,
          starts_at: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days from now
          ends_at: new Date(Date.now() + 86400000 * 2 + 10800000).toISOString(),
          hours_credit: 3,
          max_volunteers: 50,
          status: 'published',
          image_url: 'https://images.unsplash.com/photo-1618477461853-cf6ed80fbea5?w=800&fit=crop'
      },
      {
          id: 'evt-2',
          organization_id: orgId,
          title: 'Slum Education Camp',
          description: 'Teaching basic mathematics and English to underprivileged kids.',
          category: 'education',
          location_name: 'Dharavi, Mumbai',
          latitude: 19.0380,
          longitude: 72.8538,
          starts_at: new Date(Date.now() + 86400000 * 5).toISOString(), // 5 days from now
          ends_at: new Date(Date.now() + 86400000 * 5 + 14400000).toISOString(),
          hours_credit: 4,
          max_volunteers: 20,
          status: 'published',
          image_url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&fit=crop'
      },
      {
          id: 'evt-3', 
          organization_id: orgId,
          title: 'Tree Plantation Drive',
          description: 'Planted 500 saplings in the national park.',
          category: 'environment',
          location_name: 'Sanjay Gandhi National Park',
          latitude: 19.2147,
          longitude: 72.9106,
          starts_at: new Date(Date.now() - 86400000 * 10).toISOString(), // 10 days ago
          ends_at: new Date(Date.now() - 86400000 * 10 + 10800000).toISOString(),
          hours_credit: 3,
          max_volunteers: 100,
          status: 'completed',
          image_url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&fit=crop'
      },
      {
          id: 'evt-4', 
          organization_id: orgId,
          title: 'Animal Shelter Helping Hand',
          description: 'Helped feed and clean stray dogs at the local shelter.',
          category: 'animals',
          location_name: 'Andheri West',
          latitude: 19.1363,
          longitude: 72.8277,
          starts_at: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
          ends_at: new Date(Date.now() - 86400000 * 5 + 18000000).toISOString(),
          hours_credit: 5,
          max_volunteers: 15,
          status: 'completed',
          image_url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&fit=crop'
      }
  ];

  const { error: evErr } = await supabase.from('events').upsert(eventsToInsert);
  if (evErr) console.error("Event insert error:", evErr);

  console.log('Inserting signups for user...');
  const { error: signupErr } = await supabase.from('event_signups').upsert([
      {
          id: 'signup-1',
          event_id: 'evt-3',
          user_id: userId,
          status: 'attended',
          hours_awarded: 3
      },
      {
          id: 'signup-2',
          event_id: 'evt-4',
          user_id: userId,
          status: 'attended',
          hours_awarded: 5
      },
      {
          id: 'signup-3',
          event_id: 'evt-1',
          user_id: userId,
          status: 'registered',
          hours_awarded: 0
      }
  ]);
  if (signupErr) console.error("Signup insert error:", signupErr);

  // Update user's profile hours
  await supabase.from('profiles').update({ total_hours: 8, rank_level: 2 }).eq('id', userId);

  console.log('Inserting rewards...');
  const rewards = [
      {
          id: 'rew-1',
          title: '20% off all orders',
          brand_name: 'Zomato',
          description: 'Get 20% off on all food deliveries. Valid for 30 days.',
          discount_percent: 20,
          code: 'IMPACTO20Z',
          min_hours: 5,
          min_rank_level: 1,
          partner_color: 'bg-red-500'
      },
      {
          id: 'rew-2',
          title: 'Flat ₹500 off Flights',
          brand_name: 'MakeMyTrip',
          description: 'Save on your next flight booking for volunteering.',
          discount_percent: 10,
          code: 'IMPACTOFLIGHT',
          min_hours: 20,
          min_rank_level: 3,
          partner_color: 'bg-blue-500'
      },
      {
          id: 'rew-3',
          title: 'Buy 1 Get 1 Free Beverage',
          brand_name: 'Starbucks',
          description: 'Enjoy a free beverage when you buy one of equal or greater value.',
          discount_percent: 50,
          code: 'SBUXIMPACT',
          min_hours: 10,
          min_rank_level: 2,
          partner_color: 'bg-emerald-600'
      }
  ];
  const { error: rewErr } = await supabase.from('rewards').upsert(rewards);
  if (rewErr) console.error("Rewards insert error:", rewErr);

  console.log('Redeeming reward for user...');
  const { error: redErr } = await supabase.from('reward_redemptions').upsert([
      {
          id: 'red-1',
          user_id: userId,
          reward_id: 'rew-1'
      }
  ]);
  if (redErr) console.error("Redemption insert error:", redErr);

  console.log('Seed complete!');
}

seed().catch(console.error);
