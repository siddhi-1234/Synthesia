async function run() {
  try {
    const email = `fav_test_${Date.now()}@example.com`;
    const password = 'password123';
    console.log(`1. Creating test user: ${email}`);
    
    // 1. Signup
    const signupRes = await fetch('http://localhost:8080/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Favourites Tester',
        email: email,
        password: password
      })
    });
    const signupData = await signupRes.json();
    if (signupRes.status !== 201) {
      console.error('Signup failed:', signupData);
      return;
    }
    const token = signupData.token;
    console.log('Signup success. Token received.');

    // 2. Fetch track info from search
    console.log('2. Fetching a test track to favorite');
    const searchRes = await fetch('http://localhost:8080/api/songs/search?q=believer');
    const searchData = await searchRes.json();
    const testTrack = searchData.results[0];
    console.log(`Selected track: "${testTrack.name}" by ${testTrack.artist_name} (ID: ${testTrack.id})`);

    const songPayload = {
      id: testTrack.id,
      name: testTrack.name,
      artist_name: testTrack.artist_name,
      image: testTrack.image,
      duration: testTrack.duration.toString(),
      audio: testTrack.audio
    };

    // 3. Add to favorites
    console.log('3. Adding track to favourites');
    const addFavRes = await fetch('http://localhost:8080/api/songs/favourite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ song: songPayload })
    });
    const addFavData = await addFavRes.json();
    console.log('Response status:', addFavRes.status);
    console.log('Favourites list after adding:', addFavData);

    if (addFavData.length !== 1 || addFavData[0].artist_name !== testTrack.artist_name) {
      console.error('FAILED: Favourites not added correctly or artist_name field is missing/ignored in schema!');
      return;
    }
    console.log('SUCCESS: Add to favourites verified. artist_name matches.');

    // 4. Remove from favorites
    console.log('4. Removing track from favourites');
    const removeFavRes = await fetch('http://localhost:8080/api/songs/favourite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ song: songPayload })
    });
    const removeFavData = await removeFavRes.json();
    console.log('Response status:', removeFavRes.status);
    console.log('Favourites list after removing:', removeFavData);

    if (removeFavData.length !== 0) {
      console.error('FAILED: Favourites not removed correctly!');
      return;
    }
    console.log('SUCCESS: Remove from favourites verified.');
  } catch (err) {
    console.error('Test failed with error:', err.message);
  }
}

run();
