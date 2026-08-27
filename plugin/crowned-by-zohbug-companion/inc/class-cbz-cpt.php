<?php
/**
 * Custom post types: custom-order requests and the contacts inbox.
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the store-facing CPTs.
 */
class CBZ_Companion_CPT {

	const CUSTOM_ORDER = 'cbz_custom_order';
	const MESSAGE      = 'cbz_message';

	/**
	 * Hook registration.
	 */
	public function __construct() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_filter( 'manage_' . self::CUSTOM_ORDER . '_posts_columns', array( $this, 'custom_order_columns' ) );
		add_action( 'manage_' . self::CUSTOM_ORDER . '_posts_custom_column', array( $this, 'custom_order_column_content' ), 10, 2 );
	}

	/**
	 * Register CPTs.
	 */
	public static function register() {
		register_post_type(
			self::CUSTOM_ORDER,
			array(
				'labels'       => array(
					'name'          => __( 'Custom Orders', 'crowned-by-zohbug-companion' ),
					'singular_name' => __( 'Custom Order', 'crowned-by-zohbug-companion' ),
					'add_new_item'  => __( 'New Custom Order', 'crowned-by-zohbug-companion' ),
					'edit_item'     => __( 'Edit Custom Order', 'crowned-by-zohbug-companion' ),
				),
				'public'       => false,
				'show_ui'      => true,
				'show_in_menu' => 'crowned-by-zohbug',
				'menu_icon'    => 'dashicons-scissors',
				'menu_position' => 56,
				'supports'     => array( 'title', 'editor', 'custom-fields' ),
				'capability_type' => 'post',
				'map_meta_cap' => true,
			)
		);

		register_post_type(
			self::MESSAGE,
			array(
				'labels'       => array(
					'name'          => __( 'Crowned Inbox', 'crowned-by-zohbug-companion' ),
					'singular_name' => __( 'Message', 'crowned-by-zohbug-companion' ),
				),
				'public'       => false,
				'show_ui'      => true,
				'show_in_menu' => 'crowned-by-zohbug',
				'menu_icon'    => 'dashicons-email-alt',
				'menu_position' => 57,
				'supports'     => array( 'title', 'editor', 'custom-fields' ),
				'capability_type' => 'post',
				'map_meta_cap' => true,
			)
		);
	}

	/**
	 * Admin list columns.
	 *
	 * @param array $cols Columns.
	 * @return array
	 */
	public function custom_order_columns( $cols ) {
		return array(
			'cb'         => $cols['cb'],
			'title'      => __( 'Customer', 'crowned-by-zohbug-companion' ),
			'cbz_wig'    => __( 'Wig', 'crowned-by-zohbug-companion' ),
			'cbz_status' => __( 'Status', 'crowned-by-zohbug-companion' ),
			'date'       => $cols['date'],
		);
	}

	/**
	 * Column content.
	 *
	 * @param string $col Column key.
	 * @param int    $post_id Post ID.
	 */
	public function custom_order_column_content( $col, $post_id ) {
		if ( 'cbz_wig' === $col ) {
			echo esc_html( sprintf(
				/* translators: 1 type, 2 texture, 3 length. */
				__( '%1$s · %2$s · %3$s', 'crowned-by-zohbug-companion' ),
				get_post_meta( $post_id, '_cbz_type', true ),
				get_post_meta( $post_id, '_cbz_texture', true ),
				get_post_meta( $post_id, '_cbz_length', true )
			) );
		}
		if ( 'cbz_status' === $col ) {
			$status = get_post_meta( $post_id, '_cbz_status', true ) ?: 'New';
			echo '<span class="status status--reviewing">' . esc_html( $status ) . '</span>';
		}
	}
}
