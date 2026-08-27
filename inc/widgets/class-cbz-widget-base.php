<?php
/**
 * Base class for all Crowned by Zohbug Elementor widgets.
 *
 * Provides shared sugar: fixed category, CSS wrapper class, the brand image
 * library (so designers pick the bundled editorial/lookbook images), and
 * convenience control helpers. Individual widgets stay small by extending
 * this.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Abstract base for CBZ widgets.
 */
abstract class CBZ_Widget_Base extends \Elementor\Widget_Base {

	/**
	 * Every CBZ widget lives in the custom category.
	 */
	public function get_categories() {
		return array( 'cbz' );
	}

	/**
	 * Helpful keywords so the widget finder surfaces them.
	 */
	public function get_keywords() {
		return array( 'cbz', 'crowned', 'zohbug', 'wig', 'crown', 'woocommerce' );
	}

	/**
	 * Enqueue front-end styles when a CBZ widget is present on a page.
	 * Elementor calls this automatically after render.
	 */
	public function get_style_depends() {
		return array( 'cbz-base', 'cbz-components', 'cbz-wordpress' );
	}

	/**
	 * Reusable controls ----------------------------------------------------------------
	 */

	/**
	 * Add an eyebrow / kicker text control.
	 *
	 * @param \Elementor\Controls_Stack $obj Control stack.
	 * @param string                    $id   Control id.
	 * @param string                    $default Default text.
	 */
	protected function add_eyebrow_control( $obj, $id = 'eyebrow', $default = '' ) {
		$obj->add_control(
			$id,
			array(
				'label'   => __( 'Eyebrow / kicker', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => $default,
			)
		);
	}

	/**
	 * Add a heading control that accepts italic highlight (mark with <em>).
	 *
	 * @param \Elementor\Controls_Stack $obj Control stack.
	 * @param string                    $id   Control id.
	 * @param string                    $default Default.
	 * @param string                    $label Label.
	 */
	protected function add_title_control( $obj, $id = 'title', $default = '', $label = '' ) {
		$obj->add_control(
			$id,
			array(
				'label'       => $label ? $label : __( 'Title', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::TEXTAREA,
				'default'     => $default,
				'description' => __( 'Wrap words in &lt;em&gt;…&lt;/em&gt; for a gold italic highlight.', 'crowned-by-zohbug-wp' ),
				'rows'        => 2,
			)
		);
	}

	/**
	 * Add a lede/description control.
	 *
	 * @param \Elementor\Controls_Stack $obj Control stack.
	 * @param string                    $id   Control id.
	 * @param string                    $default Default.
	 */
	protected function add_lede_control( $obj, $id = 'lede', $default = '' ) {
		$obj->add_control(
			$id,
			array(
				'label'   => __( 'Subtext', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXTAREA,
				'default' => $default,
				'rows'    => 3,
			)
		);
	}

	/**
	 * Add a single button link control + style, returning URL/label.
	 *
	 * @param \Elementor\Controls_Stack $obj Control stack.
	 * @param string                    $id_prefix Prefix (e.g. primary, secondary).
	 * @param string                    $default_label Button label.
	 */
	protected function add_button_control( $obj, $id_prefix, $default_label = '' ) {
		$obj->add_control(
			$id_prefix . '_label',
			array(
				'label'   => sprintf( /* translators: button name. */ __( '%s button label', 'crowned-by-zohbug-wp' ), ucfirst( $id_prefix ) ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => $default_label,
			)
		);
		$obj->add_control(
			$id_prefix . '_link',
			array(
				'label'   => sprintf( /* translators: button name. */ __( '%s button link', 'crowned-by-zohbug-wp' ), ucfirst( $id_prefix ) ),
				'type'    => \Elementor\Controls_Manager::URL,
				'default' => array( 'url' => '#' ),
			)
		);
		$obj->add_control(
			$id_prefix . '_style',
			array(
				'label'   => sprintf( /* translators: button name. */ __( '%s button style', 'crowned-by-zohbug-wp' ), ucfirst( $id_prefix ) ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => array(
					'btn--gold'    => __( 'Gold (primary)', 'crowned-by-zohbug-wp' ),
					'btn--primary' => __( 'Pink', 'crowned-by-zohbug-wp' ),
					'btn--light'   => __( 'Light', 'crowned-by-zohbug-wp' ),
					'btn--dark'    => __( 'Dark outline', 'crowned-by-zohbug-wp' ),
				),
				'default' => 'btn--gold',
			)
		);
	}

	/**
	 * Render an anchor button from the controls above.
	 *
	 * @param array  $s    Widget settings.
	 * @param string $id_prefix Prefix.
	 * @param string $size Optional size class (btn--lg).
	 */
	protected function render_button( $s, $id_prefix, $size = '' ) {
		$label = $s[ $id_prefix . '_label' ] ?? '';
		if ( ! $label ) {
			return;
		}
		$link  = $s[ $id_prefix . '_link' ] ?? array();
		$style = $s[ $id_prefix . '_style' ] ?? 'btn--gold';
		$url   = $link['url'] ?? '#';
		$this->add_render_attribute(
			$id_prefix . '_btn',
			array(
				'class' => 'btn ' . $style . ( $size ? ' ' . $size : '' ),
				'href'  => esc_url( $url ),
			)
		);
		if ( ! empty( $link['is_external'] ) ) {
			$this->add_render_attribute( $id_prefix . '_btn', 'target', '_blank' );
			$this->add_render_attribute( $id_prefix . '_btn', 'rel', 'noopener noreferrer' );
		}
		echo '<a ' . $this->get_render_attribute_string( $id_prefix . '_btn' ) . '>' . esc_html( $label ) . '</a>';
	}

	/**
	 * Output a section-head block.
	 *
	 * @param array  $s Settings.
	 * @param string $eyebrow_k Eyebrow key.
	 * @param string $title_k Title key.
	 * @param string $lede_k Lede key.
	 * @param bool   $left Left-aligned.
	 */
	protected function render_section_head( $s, $eyebrow_k = 'eyebrow', $title_k = 'title', $lede_k = 'lede', $left = false ) {
		if ( empty( $s[ $eyebrow_k ] ) && empty( $s[ $title_k ] ) && empty( $s[ $lede_k ] ) ) {
			return;
		}
		$class = $left ? 'section-head section-head--left' : 'section-head';
		echo '<div class="' . esc_attr( $class ) . '">';
		if ( ! empty( $s[ $eyebrow_k ] ) ) {
			echo '<p class="eyebrow' . ( $left ? '' : ' centered' ) . '">' . esc_html( $s[ $eyebrow_k ] ) . '</p>';
		}
		if ( ! empty( $s[ $title_k ] ) ) {
			echo '<h2>' . wp_kses_post( $s[ $title_k ] ) . '</h2>';
		}
		if ( ! empty( $s[ $lede_k ] ) ) {
			echo '<p class="lede">' . wp_kses_post( $s[ $lede_k ] ) . '</p>';
		}
		echo '</div>';
	}
}
