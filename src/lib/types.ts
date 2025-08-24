export interface Profile {
  id: number;
  name: string;
  age: number;
  address: string;
  contactInformation: string;
  socialMediaLinks: string;
  interests: string;
  aboutMe: string;
  avatar: string;
  availability: { [day: string]: boolean };
}

export interface BucketListItem {
  id: number;
  title: string;
  description: string;
  progress: number;
}

export interface Song {
  id: number;
  title: string;
  artist: string;
}

export interface Confession {
  id: number;
  text: string;
  timestamp: string;
}

export interface Memory {
  id: number;
  imageUrl: string;
  caption: string;
  timestamp: string;
}
