import { Rating } from './Rating';
import { Faculty } from './Faculty';
import { DocumentType } from './DocumentType';
import { SolutionType } from './SolutionType';

export interface Document {
  id: string;
  type: DocumentType;
  solution?: SolutionType;
  date: Date;
  semester: string;
  publicComment?: string;
  file?: string;
  numPages?: number;
  publishedOn?: Date;
  downloadable: boolean;
  rating: Rating;
  lastUpdated: Date;
  faculty: Faculty;
  lectures: string[];
  examiners: string[];
  public: boolean;
}
