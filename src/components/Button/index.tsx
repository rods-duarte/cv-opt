import { ButtonProps } from "@mui/material/Button";
import { StyledButton } from "./style";

export default function Button(props: ButtonProps) {
    return (
        <StyledButton {...props} >
            {props.children}
        </StyledButton>
    )
}