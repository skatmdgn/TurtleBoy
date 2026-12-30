using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class PlyBulletList : MonoBehaviour
{
    public GameObject plyBullet;
    public Transform onPlyBulletPos;

    [HideInInspector] public List<GameObject> plyBullets = new List<GameObject>();

    private void Awake()
    {
        for (int i = 0; i < transform.childCount; ++i)
            plyBullets.Add(transform.GetChild(i).gameObject);
    }

    public void onBullet()
    {
        if (plyBullets.Count == 0)
        {
            Instantiate(plyBullet, onPlyBulletPos.position, Quaternion.identity, transform);
            return;
        }

        plyBullets[0].SetActive(true);
        plyBullets.RemoveAt(0);
    }
}
