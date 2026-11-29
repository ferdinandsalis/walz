import { redirect } from 'react-router'

// The supporters page became part of the donation page /unterstuetzen;
// old links and bookmarks move there for good
export function loader() {
  return redirect('/unterstuetzen', 301)
}
