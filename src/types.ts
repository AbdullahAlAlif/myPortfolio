export interface SocialLink {
  platform: string;
  url: string;
}

export interface AboutData {
  bio: string;
  imageUrl: string;
  cvUrl?: string;
  badges: string[];
  socialLinks: SocialLink[];
}

export interface Skill {
  id: string;
  year: string;
  title: string;
  desc: string;
}

export interface Project {
  id: string;
  title: string;
  githubUrl: string;
  img: string;
  span: string;
}

export interface PortfolioData {
  about: AboutData;
  skills: Skill[];
  projects: Project[];
}
