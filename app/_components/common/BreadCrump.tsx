import { Fragment } from "react";
import { FaLongArrowAltRight } from "react-icons/fa";

interface IProps {
  label: (string | React.ReactNode)[];
}

export default function BreadCrump({ label }: IProps) {
  return (
    <nav aria-label="Breadcrumb" className="text-xl flex gap-3 items-center px-2">
      {label.map((item, index) => (
        <Fragment key={index}>
          <div>{item}</div>
          {index !== label.length - 1 && (
            <FaLongArrowAltRight className="primary-text" aria-hidden />
          )}
        </Fragment>
      ))}
    </nav>
  );
}
