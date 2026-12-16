import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, addDoc, doc, deleteDoc } from "firebase/firestore";
import { query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";

// components
import Nav from '../components/Nav.jsx'
import Login from '../components/Login.jsx'
import Signup from '../components/Signup.jsx'
import PersonalList from '../components/PersonalList.jsx'
import RecentsList from '../components/RecentsList.jsx'
import Foot from '../components/Foot.jsx'

// styles
import '../App.css'

const url = "https://api.listenbrainz.org/1/user/jorch.mp3/listens?count=10";

// helper! get the spotify url from the json output! stat!
function getSpotifyUrl(metadata) {
    if (!metadata) { // doesn't exist
        return null;
    }
    const info = metadata["additional_info"] || {}; // empty if doesn't exist

    // account for the two types of links that can show up

    // exists and starts with link
    if (info["spotify_id"] && info["spotify_id"].startsWith("https://open.spotify.com/track/")) {
        return info["spotify_id"]; // one type of link
    }

    // exists and starts with link
    if (info["origin_url"] && info["origin_url"].startsWith("https://open.spotify.com/track/")) {
        return info["origin_url"]; // second type of link (same thing)
    }

    return null; // checks didn't find anything
}


// helper! 
// make the data more consistent (thanks a lot listenbrainz) (just kidding youre free and thats beautiful)
function normalizeListens(payload) {
    // listens array at the top level from the json output
    let listens = [];

    if (!payload) { // doesn't exist
        return listens; // so the whole thing doesn't die and just throw errors
    }

    // sigh. weird inconsistent structure BOOOO
    // getting the metadata "listens" array that all the other stuff is nested inside of
    if (payload["payload"] && payload["payload"]["listens"]) {
        listens=payload["payload"]["listens"];
    } else if (payload["listens"]) {
        listens=payload["listens"];
    }

    const mapped = listens.map(function(listen, i) {
        const metadata = listen["track_metadata"] || {}; // has the title, artist, album, etc

        const msid = listen["recording_msid"] || "listen"; // from da api for da unique id
        const timestamp = listen["listened_at"] || i; // from da api for da unique id

        return {
            id: `${msid}-${timestamp}-${i}`, // unique id
            
            // info to be displayed
            title: metadata["track_name"] || "track_name",
            artist: metadata["artist_name"] || "artist_name",
            album: metadata["release_name"] || "release_name",

            // linky link
            spotifyUrl: getSpotifyUrl(metadata)
        }
    })
    // console.log("map: ", mapped);

    const normalListens = [];

    for (let i = 0; i < mapped.length; i=i+1) {
        const song = mapped[i];

        if (!song["spotifyUrl"]) {
            continue;
        }
        
        let isDuplicate = false;

        for (let j=0; j<normalListens.length; j=j+1) {
            const toCheck = normalListens[j];
            if((toCheck["id"]==song["id"] ||
            (toCheck["title"] == song["title"] &&
                toCheck["artist"] == song["artist"]))) {
                    isDuplicate=true;
                    break;
                }
        }
        if (!isDuplicate) {
            normalListens.push(song);
        }
    }
    // console.log("nl: ", normalListens);

    // return object with the consistent structure we desire
    return normalListens;
}

// to get rid of song from list
function removeSong(list, idToRemove) {
    const newList = []; // to replace with

    for(let i=0; i<list.length; i=i+1) { // iterate through list
        const currSong = list[i];
        if(currSong["id"] !== idToRemove) { // add all the songs we DO want; skip the one we don't
            newList.push(currSong);
        }
    }

    return newList;
}

// to prevent duplicate additions, check if already added
function alrAdded(list, targetSong) {
    for (let i = 0; i < list.length; i=i+1) { // iterate through list
        const currSong = list[i];
        if (currSong["id"] == targetSong["id"]) { // if we find the song, it has been added
            return true;
        }
        if (
            targetSong["spotifyUrl"] &&
            currSong["spotifyUrl"] === targetSong["spotifyUrl"]
        ) {
            return true;
        }
        if (
            currSong["title"] === targetSong["title"] &&
            currSong["artist"] === targetSong["artist"]
        ) {
            return true;
        }
    }
    return false;
}

function Music() {
    const [songs, setSongs] = useState([]); // the list of recents
    const [userList, setUserList] = useState([]); // visitor playlist
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
            // User is logged in
            setUser(user);
        } else {
            // No user is logged in
            setUser(null);
            // TODO 2c: send logged-out visitors to the /login page
            navigate("/login");
        }
        });
        // Stop listening when the Lounge disappears from the screen
        return unsubscribe;
    }, []);

    // TODO 4b: Effect 2: load this user's locker items from Firestore.
    // Write a second useEffect here (above the "if (user === null)" line below).
    useEffect(() => {
        if(!user || !user.uid) {
            // setUserList([]);
            return;
        }
        async function getItemsFromDb() {
        try {
            const q = query(collection(db, "userList"), where("userId", "==", user.uid));
            const querySnapshot = await getDocs(q);
            const fetchedItems = querySnapshot.docs
                .map((doc) => ({ ...doc.data(), id: doc.id }))
                .sort((a,b)=>(a.index??0)-(b.index??0));
            setUserList(fetchedItems);
        } catch(e) {
            console.error("Error retrieving items: ", e);
        }
        };
        getItemsFromDb();
    }, [user]);

    function logOutUser() {
        // No setUser(null) needed here: onAuthStateChanged fires after log out and does it for us.
        signOut(auth).catch((error) => {
            console.error("Error logging out", error);
        });
    }

    useEffect(function() {
        async function handleFetch() {
            try {
                const response = await fetch(url); // fetch from listenbrainz API
                // console.log("recently (notparsed): ", response);
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }

                const result = await response.json();
                // console.log("recently (parsed): ", result);
                setSongs(normalizeListens(result));
            
            // "Check the HTTP status of a response and handle errors such as a 404."
            } catch (error) {
                console.error(error.message);
            }
            
        }
        handleFetch();
    }, []); // dependency array so it doesnt run on every render #429 #toomany #bad


    // add the song to the user list!
    async function handleAdd(song) {
        if (!user || alrAdded(userList, song)) {
            return;
        }

        const songData = {
            title: song["title"],
            artist: song["artist"],
            album: song["album"],
            spotifyUrl: song["spotifyUrl"],
            userId: user.uid,
        };

        try {
            const docRef = await addDoc(collection(db, "userList"), songData);
            const savedSongWithId = {
                ...songData,
                id: docRef.id,
            }
            setUserList(function(oldList) {
                return oldList.concat(savedSongWithId); // a new song?! get that jawn in there
            })
        } catch (e) {
            console.error("Error adding song to playlist: ", e);
        }
    }

    

    // get rid of a song from the user list!
    async function handleRemove(song) {
        if (!user) {
            return;
        }
        try {
            await deleteDoc(doc(db, "userList", song["id"]));
            setUserList(function(oldList) {
                return removeSong(oldList, song["id"]); // update useState
            })
        } catch (e) {
            console.error("Error removing song from playlist: ", e);
        }
    }

    // day 11 slides
    async function getSongsFromDb() {
        try {
            const querySnapshot = await getDocs(collection(db, "userList"));
            const fetchedSongs = querySnapshot.docs.map((song) => ({
                ...song.data(),
                id: song.id
            }));
            setUserList(fetchedSongs);
        } catch (e) {
            console.error("Error fetching user playlist: ", e);
        }
    }

    return (
        <div>
            <Nav />
            <header>
                <h1>Music discovery app</h1>
                <button className="logOut" onClick={logOutUser}>Log out</button>
                {/* <p>New user? Sign up <Link to="/signup">{"here"}</Link></p> */}
            </header>
            <p>
                This dashboard displays songs I've recently listened to (as supplied by <a href="https://listenbrainz.readthedocs.io/en/latest/users/api/index.html">
                the ListenBrainz API</a>).
                The number of songs displayed may vary. The original list is ten songs, but I deduplicate repeats and remove
                any songs that don't have Spotify links in their metadata.
                Site visitors can add songs of interest to their own list, then copy the Spotify links.
                In Spotify's desktop app, you can copy and paste links into a Spotify playlist to add them.
            </p>
            <br />
            <p>Saved: {userList.length}</p>
            <div className="lists-container">
                <PersonalList savedSongs={userList} onRemove={handleRemove} />
                <RecentsList recentSongs={songs} onAdd={handleAdd}/>
            </div>
            <Foot />
        </div>
    )
}

export default Music