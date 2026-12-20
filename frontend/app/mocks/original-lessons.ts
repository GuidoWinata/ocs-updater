// Original offline OCS modules extracted losslessly from Mulai-OCS.html.
export type OriginalLesson={path:string;sha256:string;size:number};
const originalLessons:Record<string,OriginalLesson>={
  "BIN-001": {
    "path": "/learning-assets/original-lessons/BIN-001.ocsbin",
    "sha256": "381c54c9c39620db64fc04fb4c4ce3c975df6d28dc56412bb23b3cff05b9eeda",
    "size": 4678148
  },
  "NUM-001": {
    "path": "/learning-assets/original-lessons/NUM-001.ocsbin",
    "sha256": "994325e1fb50a4cc2fa4c5bd88a5f7ba0660e3ecf4cca5c264b804cf39886157",
    "size": 9661908
  },
  "NUM-099": {
    "path": "/learning-assets/original-lessons/NUM-099.ocsbin",
    "sha256": "c84140d38835d97cfec85641b2a4263a9d7acad36a563159f119cda2ca6b2d33",
    "size": 3349298
  },
  "PAU-057": {
    "path": "/learning-assets/original-lessons/PAU-057.ocsbin",
    "sha256": "70f857d390725704616b449bd76c5f5646d1085b6a95205ae7b3b9fdddce91c4",
    "size": 4797230
  }
};
export function getOriginalLesson(id:string):OriginalLesson|undefined {return Object.hasOwn(originalLessons,id)?originalLessons[id]:undefined;}
