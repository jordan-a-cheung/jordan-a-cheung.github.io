import { useEffect, useRef, useState } from "react";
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
import ShortcutsPanel from '../components/ShortcutsPanel.jsx'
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

// find matching saved song to prevent duplicates and support shortcut removal
function findSavedSong(list, targetSong) {
    for (let i = 0; i < list.length; i=i+1) { // iterate through list
        const currSong = list[i];
        if (currSong["id"] == targetSong["id"]) { // if we find the song, it has been added
            return currSong;
        }
        if (
            targetSong["spotifyUrl"] &&
            currSong["spotifyUrl"] === targetSong["spotifyUrl"]
        ) {
            return currSong;
        }
        if (
            currSong["title"] === targetSong["title"] &&
            currSong["artist"] === targetSong["artist"]
        ) {
            return currSong;
        }
    }
    return null;
}

// to prevent duplicate additions, check if already added
function alrAdded(list, targetSong) {
    return Boolean(findSavedSong(list, targetSong));
}

// collect Spotify URLs from a song list for clipboard copy
function collectUrls(songs) {
    const urls = [];
    for (let i = 0; i < songs.length; i = i + 1) {
        const url = songs[i]["spotifyUrl"];
        if (url) {
            urls.push(url);
        }
    }
    return urls;
}

function Music() {
    const [songs, setSongs] = useState([]); // the list of recents
    const [userList, setUserList] = useState([]); // visitor playlist
    const [user, setUser] = useState(null);
    const [isLoadingRecents, setIsLoadingRecents] = useState(true);
    const [recentsError, setRecentsError] = useState(null);
    const [dbError, setDbError] = useState(null);
    const [pendingAddIds, setPendingAddIds] = useState([]);
    const [pendingRemoveIds, setPendingRemoveIds] = useState([]);
    const [announcement, setAnnouncement] = useState("");
    const [copyStatus, setCopyStatus] = useState("");
    const [shortcutsEnabled, setShortcutsEnabled] = useState(true);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const [activeList, setActiveList] = useState("recents");
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [isMobileViewport, setIsMobileViewport] = useState(function () {
        return typeof window !== "undefined" && window.matchMedia("(max-width: 899px)").matches;
    });
    const pendingPersonalFocusRef = useRef(null);
    const keyHandlerRef = useRef(null);
    const navigate = useNavigate();

    const shortcutsActive = shortcutsEnabled && !isMobileViewport;

    useEffect(() => {
        const mediaQuery = window.matchMedia("(max-width: 899px)");
        function handleMediaChange(event) {
            setIsMobileViewport(event.matches);
            if (event.matches) {
                setShowShortcuts(false);
                setSelectedIndex(null);
            }
        }
        mediaQuery.addEventListener("change", handleMediaChange);
        return function () {
            mediaQuery.removeEventListener("change", handleMediaChange);
        };
    }, []);

    function announce(message) {
        setAnnouncement("");
        setTimeout(() => {
            setAnnouncement(message);
        }, 10);
    }

    function focusSongButton(listName, index) {
        const button = document.querySelector(
            `[data-song-action="true"][data-song-list="${listName}"][data-song-index="${index}"]`
        );
        if (button) {
            button.focus();
            button.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }

    function handleSelectSong(listName, index) {
        setActiveList(listName);
        setSelectedIndex(index);
    }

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
    }, [navigate]);

    // TODO 4b: Effect 2: load this user's locker items from Firestore.
    // Write a second useEffect here (above the "if (user === null)" line below).
    useEffect(() => {
        if(!user || !user.uid) {
            // setUserList([]);
            return;
        }
        async function getItemsFromDb() {
        try {
            setDbError(null);
            const q = query(collection(db, "userList"), where("userId", "==", user.uid));
            const querySnapshot = await getDocs(q);
            const fetchedItems = querySnapshot.docs
                .map((doc) => ({ ...doc.data(), id: doc.id }))
                .sort((a,b)=>(a.index??0)-(b.index??0));
            setUserList(fetchedItems);
        } catch(e) {
            console.error("Error retrieving items: ", e);
            setDbError("Could not load your saved list.");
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
                setIsLoadingRecents(true);
                setRecentsError(null);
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
                setRecentsError("Could not load recent listens right now.");
            } finally {
                setIsLoadingRecents(false);
            }
            
        }
        handleFetch();
    }, []); // dependency array so it doesnt run on every render #429 #toomany #bad


    // add the song to the user list!
    async function handleAdd(song) {
        if (!user || pendingAddIds.includes(song["id"])) {
            return;
        }
        if (alrAdded(userList, song)) {
            handleAlreadyAdded(song);
            return;
        }

        const songData = {
            title: song["title"],
            artist: song["artist"],
            album: song["album"],
            spotifyUrl: song["spotifyUrl"],
            userId: user.uid,
        };

        setPendingAddIds(function(prev) {
            return prev.concat(song["id"]);
        });
        setDbError(null);

        try {
            const docRef = await addDoc(collection(db, "userList"), songData);
            const savedSongWithId = {
                ...songData,
                id: docRef.id,
            }
            setUserList(function(oldList) {
                return oldList.concat(savedSongWithId); // a new song?! get that jawn in there
            });
            announce(`Added ${song["title"]} by ${song["artist"]} to your list.`);
        } catch (e) {
            console.error("Error adding song to playlist: ", e);
            setDbError("Could not add song to your list. Please try again.");
        } finally {
            setPendingAddIds(function(prev) {
                return prev.filter(function(id) { return id !== song["id"]; });
            });
        }
    }

    function handleAlreadyAdded(song) {
        announce(`${song["title"]} by ${song["artist"]} is already in your list.`);
    }

    // get rid of a song from the user list!
    async function handleRemove(song) {
        if (!user || pendingRemoveIds.includes(song["id"])) {
            return false;
        }

        const removedIndex = userList.findIndex(function(item) {
            return item["id"] === song["id"];
        });
        const activeEl = document.activeElement;
        const moveFocus = Boolean(activeEl && activeEl.closest && activeEl.closest(".personalSongs"));

        setCopyStatus("");
        setPendingRemoveIds(function(prev) {
            return prev.concat(song["id"]);
        });
        setDbError(null);

        try {
            await deleteDoc(doc(db, "userList", song["id"]));
            if (removedIndex !== -1) {
                pendingPersonalFocusRef.current = { index: removedIndex, moveFocus: moveFocus };
                if (activeList === "personal") {
                    const remainingCount = userList.length - 1;
                    setSelectedIndex(remainingCount <= 0 ? null : Math.min(removedIndex, remainingCount - 1));
                }
            }
            setUserList(function(oldList) {
                return removeSong(oldList, song["id"]); // update useState
            });
            announce(`Removed ${song["title"]} by ${song["artist"]} from your list.`);
            return true;
        } catch (e) {
            pendingPersonalFocusRef.current = null;
            console.error("Error removing song from playlist: ", e);
            setDbError("Could not remove song from your list. Please try again.");
            return false;
        } finally {
            setPendingRemoveIds(function(prev) {
                return prev.filter(function(id) { return id !== song["id"]; });
            });
        }
    }

    async function handleCopyLinks() {
        const urls = collectUrls(userList);

        if (urls.length === 0) {
            setCopyStatus("No Spotify links to copy.");
            return;
        }

        const textToCopy = urls.join("\n");

        try {
            await navigator.clipboard.writeText(textToCopy);
            setCopyStatus(`Copied links to ${urls.length} of ${userList.length} songs.`);
        } catch {
            setCopyStatus("Could not copy links.");
        }
    }

    useEffect(() => {
        const pending = pendingPersonalFocusRef.current;
        if (!pending) {
            return;
        }
        pendingPersonalFocusRef.current = null;

        if (!pending.moveFocus) {
            return;
        }

        if (userList.length === 0) {
            document.getElementById("personal-empty-state")?.focus();
            return;
        }

        const nextIndex = Math.min(pending.index, userList.length - 1);
        focusSongButton("personal", nextIndex);
    }, [userList]);

    useEffect(() => {
        keyHandlerRef.current = function handleGlobalKeyDown(event) {
            if (event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }

            if (event.key === "Escape") {
                if (showShortcuts) {
                    event.preventDefault();
                    setShowShortcuts(false);
                    return;
                }
                if (shortcutsEnabled && selectedIndex !== null) {
                    event.preventDefault();
                    setSelectedIndex(null);
                    announce("Cleared song selection.");
                }
                return;
            }

            const target = event.target;
            if (
                target &&
                (target.tagName === "INPUT" ||
                    target.tagName === "TEXTAREA" ||
                    target.tagName === "SELECT" ||
                    target.isContentEditable)
            ) {
                return;
            }

            if (!shortcutsEnabled || isMobileViewport) {
                return;
            }

            const key = event.key.toLowerCase();

            if (key === "i" || event.key === "?") {
                event.preventDefault();
                setShowShortcuts(function(prev) { return !prev; });
                return;
            }

            if (/^[0-9]$/.test(key)) {
                event.preventDefault();
                const targetIndex = key === "0" ? 9 : Number(key) - 1;
                const activeSongs = activeList === "personal" ? userList : songs;
                const listLabel = activeList === "personal" ? "Your list" : "Jordan's recent listens";

                if (targetIndex >= activeSongs.length) {
                    announce(`No song at position ${targetIndex + 1} in ${listLabel}.`);
                    return;
                }

                setSelectedIndex(targetIndex);
                focusSongButton(activeList, targetIndex);
                return;
            }

            if (key === "s" || event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                const nextList =
                    event.key === "ArrowLeft"
                        ? "personal"
                        : event.key === "ArrowRight"
                        ? "recents"
                        : activeList === "recents"
                        ? "personal"
                        : "recents";

                const nextSongs = nextList === "personal" ? userList : songs;
                const nextLabel = nextList === "personal" ? "Your list" : "Jordan's recent listens";

                setActiveList(nextList);

                if (nextSongs.length > 0) {
                    const nextIdx = selectedIndex !== null ? Math.min(selectedIndex, nextSongs.length - 1) : 0;
                    setSelectedIndex(nextIdx);
                    focusSongButton(nextList, nextIdx);
                    announce(`Switched to ${nextLabel}, ${nextSongs.length} ${nextSongs.length === 1 ? "song" : "songs"}.`);
                } else {
                    setSelectedIndex(null);
                    announce(`Switched to ${nextLabel}. Your list is empty.`);
                }
                return;
            }

            if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !event.defaultPrevented) {
                const activeSongs = activeList === "personal" ? userList : songs;
                if (activeSongs.length === 0) {
                    return;
                }
                event.preventDefault();
                const nextIdx =
                    event.key === "ArrowDown"
                        ? (selectedIndex === null ? 0 : Math.min(selectedIndex + 1, activeSongs.length - 1))
                        : (selectedIndex === null ? activeSongs.length - 1 : Math.max(selectedIndex - 1, 0));
                setSelectedIndex(nextIdx);
                focusSongButton(activeList, nextIdx);
                return;
            }

            if (key === "a") {
                event.preventDefault();
                if (activeList === "recents" && selectedIndex !== null && songs[selectedIndex]) {
                    handleAdd(songs[selectedIndex]);
                } else if (activeList === "personal" && selectedIndex !== null && userList[selectedIndex]) {
                    announce(`${userList[selectedIndex]["title"]} is already in Your list.`);
                } else {
                    announce("Select a song from Jordan's recent listens first using keys 1 to 0 or arrow keys.");
                }
                return;
            }

            if (key === "r") {
                event.preventDefault();
                if (activeList === "personal" && selectedIndex !== null && userList[selectedIndex]) {
                    handleRemove(userList[selectedIndex]);
                } else if (activeList === "recents" && selectedIndex !== null && songs[selectedIndex]) {
                    const savedMatch = findSavedSong(userList, songs[selectedIndex]);
                    if (savedMatch) {
                        handleRemove(savedMatch);
                    } else {
                        announce(`${songs[selectedIndex]["title"]} is not in Your list.`);
                    }
                } else {
                    announce("Select a saved song first to remove it.");
                }
                return;
            }

            if (key === "o") {
                event.preventDefault();
                const activeSongs = activeList === "personal" ? userList : songs;
                const selectedSong = selectedIndex !== null ? activeSongs[selectedIndex] : null;
                if (selectedSong && selectedSong["spotifyUrl"]) {
                    window.open(selectedSong["spotifyUrl"], "_blank", "noopener,noreferrer");
                    announce(`Opened ${selectedSong["title"]} on Spotify.`);
                } else {
                    announce("Select a song first to open it on Spotify.");
                }
                return;
            }

            if (key === "c") {
                event.preventDefault();
                handleCopyLinks();
            }
        };
    });

    useEffect(() => {
        function onKeyDown(event) {
            if (keyHandlerRef.current) {
                keyHandlerRef.current(event);
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return function () {
            window.removeEventListener("keydown", onKeyDown);
        };
    }, []);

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
        <div className="music-page">
            <Nav />
            <main id="main-content" aria-labelledby="music-page-title">
                <header>
                    <h1 id="music-page-title">Music discovery app</h1>
                    <button
                        type="button"
                        className="logOut"
                        onClick={logOutUser}
                        aria-label="Log out of Music discovery app"
                    >
                        Log out
                    </button>
                    {/* <p>New user? Sign up <Link to="/signup">{"here"}</Link></p> */}
                </header>
                <p>
                    This dashboard displays songs I've recently listened to (as supplied by <a href="https://listenbrainz.readthedocs.io/en/latest/users/api/index.html">
                    the ListenBrainz API</a>, which syncs my listening history sporadically and not instantly).
                    The number of songs displayed may vary. The original list is ten songs, but I deduplicate repeats and remove
                    any songs that don't have Spotify links in their metadata.
                    Site visitors can add songs of interest to their own list, then copy the Spotify links.
                    In Spotify's desktop app, you can copy and paste links into a Spotify playlist to add them.
                </p>
                <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                    {announcement}
                </div>
                {dbError && (
                    <p role="alert" className="error">
                        {dbError}
                    </p>
                )}
                <div className="music-toolbar">
                    <p aria-live="polite" aria-atomic="true">Saved: {userList.length}</p>
                </div>
                <div className="lists-container">
                    <PersonalList
                        savedSongs={userList}
                        onRemove={handleRemove}
                        pendingRemoveIds={pendingRemoveIds}
                        copyStatus={copyStatus}
                        onCopyLinks={handleCopyLinks}
                        shortcutsEnabled={shortcutsActive}
                        isActiveList={shortcutsActive && activeList === "personal"}
                        selectedIndex={shortcutsActive ? selectedIndex : null}
                        onSelectSong={handleSelectSong}
                    />
                    <RecentsList
                        recentSongs={songs}
                        isSongSaved={(song) => alrAdded(userList, song)}
                        onAdd={handleAdd}
                        onAlreadyAdded={handleAlreadyAdded}
                        pendingAddIds={pendingAddIds}
                        isLoading={isLoadingRecents}
                        error={recentsError}
                        shortcutsEnabled={shortcutsActive}
                        isActiveList={shortcutsActive && activeList === "recents"}
                        selectedIndex={shortcutsActive ? selectedIndex : null}
                        onSelectSong={handleSelectSong}
                    />
                </div>
            </main>
            {!isMobileViewport && (
                <ShortcutsPanel
                    isOpen={showShortcuts}
                    shortcutsEnabled={shortcutsEnabled}
                    onToggleOpen={function () {
                        setShowShortcuts(function (prev) { return !prev; });
                    }}
                    onClose={function () {
                        setShowShortcuts(false);
                    }}
                    onToggleEnabled={function (enabled) {
                        setShortcutsEnabled(enabled);
                        if (!enabled) {
                            setSelectedIndex(null);
                        }
                        announce(enabled ? "Single-key shortcuts enabled." : "Single-key shortcuts disabled.");
                    }}
                />
            )}
            <Foot />
        </div>
    )
}

export default Music