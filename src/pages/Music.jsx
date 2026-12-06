import { useEffect, useState } from 'react';

// components
import Nav from '../components/Nav.jsx'
import PersonalList from '../components/PersonalList.jsx'
import RecentsList from '../components/RecentsList.jsx';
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

    // return object with the consistent structure we desire
    return listens.map(function(listen, index){
        const metadata = listen["track_metadata"] || {}; // has the title, artist, album, etc

        const msid = listen["recording_msid"] || "listen"; // from da api for da unique id
        const timestamp = listen["listened_at"] || index; // from da api for da unique id
        return({
            id: `${msid}-${timestamp}-${index}`, // unique id
            
            // info to be displayed
            title: metadata["track_name"] || "track_name",
            artist: metadata["artist_name"] || "artist_name",
            album: metadata["release_name"] || "release_name",

            // linky link
            spotifyUrl: getSpotifyUrl(metadata)
        });
    });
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
    }
    return false;
}

function Music() {
    const [songs, setSongs] = useState([]); // the list of recents
    const [userList, setUserList] = useState([]); // visitor playlist

    useEffect(function() {
        async function handleFetch() {
            try {
                const response = await fetch(url); // fetch from listenbrainz API
                console.log("recently (notparsed): ", response);
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }

                const result = await response.json();
                console.log("recently (parsed): ", result);
                setSongs(normalizeListens(result));
            
            // "Check the HTTP status of a response and handle errors such as a 404."
            } catch (error) {
                console.error(error.message);
            }
            
        }
        handleFetch();
    }, []); // dependency array so it doesnt run on every render #429 #toomany #bad


    // add the song to the user list!
    function handleAdd(song) {
        function updateList(oldList) {
            if (alrAdded(oldList, song)) { // if already added, return the same ol list
                return oldList;
            }
            return oldList.concat(song); // a new song?! get that jawn in there
        }
        setUserList(updateList(userList)); // update useState
    }

    // get rid of a song from the user list!
    function handleRemove(song) {
        function updateList(oldList) {
            return removeSong(oldList, song["id"]); // that function from way back when (less than a hundred lines up)
        }
        setUserList(updateList(userList)); // update useState
    }

    return (
        <div>
            <Nav />
            <h1>Music app</h1>
            <br />
            <PersonalList savedSongs={userList} onRemove={handleRemove} />
            <RecentsList recentSongs={songs} onAdd={handleAdd}/>
            <p>Saved: {userList.length}</p>
            <Foot />
        </div>
    )
}

export default Music