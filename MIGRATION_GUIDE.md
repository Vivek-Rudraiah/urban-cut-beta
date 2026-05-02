# Urban Cut Supabase Migration Guide

## Overview
This guide outlines the migration process from localStorage/static data to Supabase backend for the Urban Cut salon booking application.

## Setup Instructions

### 1. Environment Configuration
1. Copy `.env.example` to `.env.local`
2. Add your Supabase project URL and anon key:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### 2. Database Setup
1. Create a new Supabase project
2. Run the migration scripts in order:
   ```sql
   -- Run in Supabase SQL Editor
   -- supabase/migrations/001_initial_schema.sql
   -- supabase/migrations/002_seed_data.sql
   ```

### 3. Install Dependencies
```bash
npm install @supabase/supabase-js
```

## Migration Steps

### Phase 1: Core Infrastructure ✅
- [x] Install Supabase client
- [x] Create database schema
- [x] Set up TypeScript types
- [x] Create data hooks
- [x] Create auth system

### Phase 2: Data Migration (In Progress)
- [ ] Update components to use Supabase hooks
- [ ] Replace static data with database queries
- [ ] Add authentication flow
- [ ] Implement booking creation

### Phase 3: Advanced Features
- [ ] Real-time synchronization
- [ ] Owner panel integration
- [ ] Advanced booking management

## Component Updates

### Required Changes
1. **App.tsx**: Add AuthProvider wrapper
2. **Profile.tsx**: Use useBookingsData hook
3. **Booking.tsx**: Use useCreateBooking mutation
4. **Salon pages**: Use useSalonsData hooks

### Example Migration
```typescript
// Before
import { salons } from '@/lib/data'

// After
import { useSalonsData } from '@/lib/data-adapter'
const { salons, isLoading } = useSalonsData()
```

## Database Schema

### Tables
- `profiles` - User profiles and membership
- `salons` - Salon information
- `services` - Services offered by salons
- `barbers` - Barber information and availability
- `bookings` - Booking records
- `favorites` - User favorites

### Key Features
- Row Level Security (RLS) for data privacy
- Real-time subscriptions support
- Automatic timestamp handling
- Foreign key relationships

## Authentication Flow

### Customer Sign Up/In
1. User clicks sign in button
2. SignInModal appears
3. User creates account or signs in
4. Profile automatically created in database
5. User can access booking features

### Session Management
- Automatic token refresh
- Session persistence
- Secure logout

## Real-time Features

### Booking Synchronization
```typescript
// Subscribe to booking changes
const subscription = supabase
  .channel('bookings')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'bookings' },
    (payload) => {
      // Handle real-time updates
    }
  )
  .subscribe()
```

### Barber Availability
- Real-time status updates
- Automatic busy_until handling
- Live wait time updates

## Testing

### Environment Setup
1. Use Supabase local development or staging project
2. Seed test data with provided SQL scripts
3. Test authentication flows
4. Verify real-time updates

### Verification Checklist
- [ ] Users can sign up/in
- [ ] Salons load correctly
- [ ] Booking creation works
- [ ] Profile displays user data
- [ ] Real-time updates function

## Deployment

### Production Setup
1. Create production Supabase project
2. Run migrations on production database
3. Set up production environment variables
4. Enable Row Level Security
5. Configure authentication providers

### Environment Variables
```bash
# Production
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
```

## Troubleshooting

### Common Issues
1. **CORS errors**: Ensure Supabase allows your domain
2. **RLS policies**: Check permissions in database
3. **Type errors**: Verify TypeScript types match schema
4. **Real-time not working**: Check publication settings

### Debug Tips
- Use browser dev tools to check network requests
- Verify Supabase connection in console
- Check database logs for errors
- Test queries directly in Supabase dashboard

## Next Steps

After completing the migration:
1. Add payment integration (Stripe)
2. Implement notification system
3. Add advanced analytics
4. Create owner dashboard
5. Add review and rating system
