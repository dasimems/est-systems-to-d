import React, { memo } from "react";
import { Path, Svg } from "react-native-svg";
import { TSVGIconProp } from "./types";

const CheckIcon: React.FC<TSVGIconProp> = ({
  size = 16,
  color = "#000000",
  ...props
}) => {
  return (
    <Svg
      width={size}
      height={size * (8 / 9)}
      viewBox="0 0 9 8"
      fill="none"
      {...props}
    >
      <Path
        d="M3.3699 4.9824L7.10286 1.24944C7.49339 0.858912 8.12655 0.858912 8.51708 1.24944C8.87756 1.60992 8.90529 2.17715 8.60027 2.56944L8.51708 2.66365L4.077 7.10372C3.71652 7.46421 3.14929 7.49194 2.757 7.18691L2.66279 7.10372L0.476487 4.91742C0.0859627 4.5269 0.0859627 3.89373 0.476487 3.50321C0.836971 3.14273 1.4042 3.115 1.79649 3.42002L1.8907 3.50321L3.3699 4.9824L7.10286 1.24944L3.3699 4.9824Z"
        fill={color}
      />
    </Svg>
  );
};

export default memo(CheckIcon);
