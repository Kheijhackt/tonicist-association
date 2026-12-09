# Adding Photos, Notes and Videos to the Website

The website copies its content from three Google Drive folders and the YouTube channel. One
button in the admin page does the copying. Follow the names below and everything lands in the
right place on its own.

## Keep the folders shared

All three folders stay shared as **Anyone with the link**. Everyone who adds content needs
that same access.

- **2. programme notes** — the PDF for each show
- **3. group screenshot photos** — the group picture for each show
- **Funny moments** — the funny clips

## Always start with the show number

Each show has a number: 24th, 25th, 26th. Use the same number for that show everywhere.

**Programme note (the PDF)**

    24th programme note.pdf

Number first. Nothing else in the name matters, and the date in the file name is not used —
the date shown on the site comes from the video title.

**Group photos**

    24th group photo (1).jpg
    24th group photo (2).jpg

Use (1), (2) when a show has more than one photo. The newest show always sits at the top.
Add the date only if you want it written under the photo: `24th group photo (1) 20.12.2026.jpg`

**Funny moments**

Name the file whatever you want people to read under it:

    Chaoticlem.png
    Toni? Tonic?.png

The newest one appears first.

## YouTube video title

    24th Piano Performance Video Recap (20/12/2026) - Tonicist Association

- Start with the show number.
- Keep the words **Video Recap** in the title.
- Put the date in brackets, day/month/year.
- Extra words are fine: `24th Vienna Piano Performance Video Recap (20/12/2026)` works too.

The date in the video title is the date the website shows.

## Collection timestamps (in the video description)

The **Collection** page is built from the recap video descriptions, not from a separate list.
Write one line per musical piece in the description, starting with its timestamp:

    0:00 Opening Sonata
    2:46 Nocturne in E-flat
    1:02:34 Finale

- Use `m:ss` or `h:mm:ss`.
- The title after the timestamp becomes the card's name, and the timestamp becomes the part of
  the link that opens the video at that moment. Nothing else is stored per piece, so the card
  shows the title only.
- The refresh ignores lines without a timestamp, performer names and other headers.
- Do not put anything before the timestamp except spaces; a title split onto a second line is
  dropped.

The card opens the video at that timestamp. A video with no timestamp lines adds no cards; if
you later edit a description to remove its timestamps, cards already collected from that video
stay until you run a hard refresh.

## Every new show

1. Upload the recap video with a title in the shape above.
2. Write the timestamp lines in the video description.
3. Put the PDF in **2. programme notes**.
4. Put the photo or photos in **3. group screenshot photos**.
5. Open the admin page and press **Soft Refresh From Drive & YouTube**.
6. Look at the Performances page, the Gallery and the Collection.

A show only appears once its video is up. The PDF by itself is not enough — the video is what
gives the card its picture.

## The two buttons

- **Soft Refresh From Drive & YouTube** is the one you use every time. It only adds what is
  new: it never deletes an entry, and it never changes a stored title or link. Its one edit is
  removing a leftover `timestamp` / `length` field from a card saved by an older version, which
  is reported as "dropped the stored start time". When a soft refresh writes, it
  re-sorts the stored Collection to newest video first, then start time ascending within a
  video. A newly collected piece is recognised by video and start time, so editing an
  already-collected timestamp adds a second card rather than moving the first.
- **Hard Refresh From Drive & YouTube** is the reset button. It rebuilds the three Drive/YouTube
  lists and the whole Collection from whatever is in Drive and YouTube at that moment. Use it
  when a link is wrong, a file was deleted, or you edited a description and the old timestamps
  should disappear. It overwrites anything you typed by hand into those lists, so press
  **Save All** first if you made a hand change you want to keep. A video whose description
  could not be read keeps its existing cards instead of losing them.

## If a show does not appear

Check these, then press **Soft Refresh From Drive & YouTube** again:

- Is the video uploaded, and does its title start with the show number and contain "Video Recap"?
- For the Collection: does the description contain timestamp lines in the shape above?
- Does the file name start with the show number?
- Is the file in the right folder, and not inside a folder within it?
- Is the folder still shared with **Anyone with the link**?
