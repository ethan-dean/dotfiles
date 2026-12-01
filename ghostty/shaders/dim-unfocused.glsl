void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    vec4 color = texture(iChannel0, uv);

    // iFocus is 0 when the window/surface is not focused
    if (iFocus == 0) {
        // Multiply RGB by 0.65 to darken (adjust between 0.0 and 1.0)
        color.rgb *= 0.60;
    }

    fragColor = color;
}
