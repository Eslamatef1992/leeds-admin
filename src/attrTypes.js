// The dropdown lists super admins manage, in the order shown on the Lists page.
export const ATTR_TYPES = [
  ['size', 'l_size'], ['color_family', 'l_family'], ['color', 'l_color'], ['thickness', 'l_thickness'],
  ['model', 'l_model'], ['body_type', 'l_body'], ['effect', 'l_effect'], ['finish', 'l_finish'],
  ['cut', 'l_cut'], ['roughness', 'l_rough'], ['faces', 'l_faces'],
];
export const HAS_COLOUR = (type) => type === 'color' || type === 'color_family';
