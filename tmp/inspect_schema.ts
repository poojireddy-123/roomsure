
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ugqbutvminpbhyzecdht.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVncWJ1dHZtaW5wYmh5emVjZGh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyNjYzNDksImV4cCI6MjA4NTg0MjM0OX0.7a_O1WHlJuV1LOW1wX_Hlk6F1UXPBguQRZC2-G-Dr9s';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function inspectSchema() {
    console.log("Inspecting 'listings' table...");
    const { data, error } = await supabase.from('listings').select('*').limit(1);
    if (error) {
        console.error("Error fetching listings:", error);
        return;
    }
    if (data && data.length > 0) {
        console.log("Keys found in 'listings' table:", Object.keys(data[0]));
    } else {
        console.log("No listings found in the database. Trying to search for column names via RPC or other means is limited, as JS client doesn't support schema inspection directly easily without admin keys or specific setup.");
        // Let's try to insert a dummy listing and see what it says? No, that's risky.
        // Let's try to select specific columns that we suspect might be missing.
    }
}

inspectSchema();
