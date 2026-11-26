import { Fragment } from "react";

const Collaborators = ({ people = [] }) =>
  people.map(({ name, github }, i) => (
    <Fragment key={name}>
      {i > 0 && ", "}
      {github ? (
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          className="collaborator-link"
        >
          {name}
        </a>
      ) : (
        name
      )}
    </Fragment>
  ));

export default Collaborators;
